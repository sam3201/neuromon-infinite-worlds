import { NeuralState, ElementType } from './types';
import { TYPE_EFFECTIVENESS } from './constants';

const INPUT_SIZE = 12;
const HIDDEN_SIZE = 8;
const OUTPUT_SIZE = 4;

export function createNeuralState(inheritedWeights?: NeuralState): NeuralState {
  if (inheritedWeights) {
    return {
      weights: inheritedWeights.weights.map(layer => 
        layer.map(w => w + (Math.random() - 0.5) * 0.1)
      ),
      biases: inheritedWeights.biases.map(b => b + (Math.random() - 0.5) * 0.1),
      learningRate: inheritedWeights.learningRate,
      generation: inheritedWeights.generation + 1
    };
  }
  
  const weights: number[][] = [];
  const biases: number[] = [];
  
  for (let i = 0; i < HIDDEN_SIZE; i++) {
    const layerWeights: number[] = [];
    for (let j = 0; j < INPUT_SIZE; j++) {
      layerWeights.push((Math.random() - 0.5) * 0.5);
    }
    weights.push(layerWeights);
    biases.push((Math.random() - 0.5) * 0.1);
  }
  
  for (let i = 0; i < OUTPUT_SIZE; i++) {
    const layerWeights: number[] = [];
    for (let j = 0; j < HIDDEN_SIZE; j++) {
      layerWeights.push((Math.random() - 0.5) * 0.5);
    }
    weights.push(layerWeights);
    biases.push((Math.random() - 0.5) * 0.1);
  }
  
  return {
    weights,
    biases,
    learningRate: 0.1,
    generation: 1
  };
}

function relu(x: number): number {
  return Math.max(0, x);
}

function softmax(values: number[]): number[] {
  const maxVal = Math.max(...values);
  const exp = values.map(v => Math.exp(v - maxVal));
  const sum = exp.reduce((a, b) => a + b, 0);
  return exp.map(e => e / sum);
}

export interface BattleInput {
  ownHpPercent: number;
  ownLevel: number;
  ownAttack: number;
  ownDefense: number;
  ownElement: ElementType;
  opponentHpPercent: number;
  opponentLevel: number;
  opponentAttack: number;
  opponentDefense: number;
  opponentElement: ElementType;
  lastActionSuccess: boolean;
  battleTurn: number;
}

function encodeElement(element: ElementType): number {
  const elements: ElementType[] = ['fire', 'water', 'grass', 'wind', 'electric', 'earth', 'plasma', 'dragon'];
  return elements.indexOf(element) / (elements.length - 1);
}

function getTypeAdvantage(attacker: ElementType, defender: ElementType): number {
  const effectiveness = TYPE_EFFECTIVENESS[attacker]?.[defender];
  if (effectiveness === 2) return 1;
  if (effectiveness === 0.5) return -1;
  return 0;
}

export function createInput(data: BattleInput): number[] {
  return [
    data.ownHpPercent,
    data.ownLevel / 100,
    data.ownAttack / 50,
    data.ownDefense / 50,
    encodeElement(data.ownElement),
    data.opponentHpPercent,
    data.opponentLevel / 100,
    data.opponentAttack / 50,
    data.opponentDefense / 50,
    encodeElement(data.opponentElement),
    data.lastActionSuccess ? 1 : 0,
    getTypeAdvantage(data.ownElement, data.opponentElement)
  ];
}

export function forward(state: NeuralState, input: number[]): number[] {
  let hidden: number[] = [];
  for (let i = 0; i < HIDDEN_SIZE; i++) {
    let sum = state.biases[i];
    for (let j = 0; j < INPUT_SIZE; j++) {
      sum += state.weights[i][j] * input[j];
    }
    hidden.push(relu(sum));
  }
  
  let output: number[] = [];
  for (let i = 0; i < OUTPUT_SIZE; i++) {
    let sum = state.biases[HIDDEN_SIZE + i];
    for (let j = 0; j < HIDDEN_SIZE; j++) {
      sum += state.weights[HIDDEN_SIZE + i][j] * hidden[j];
    }
    output.push(sum);
  }
  
  return softmax(output);
}

export function chooseAction(state: NeuralState, input: number[]): number {
  const probs = forward(state, input);
  
  const r = Math.random();
  let cumulative = 0;
  for (let i = 0; i < probs.length; i++) {
    cumulative += probs[i];
    if (r <= cumulative) return i;
  }
  return probs.length - 1;
}

export function train(
  state: NeuralState, 
  input: number[], 
  actionTaken: number, 
  reward: number
): NeuralState {
  const newWeights = state.weights.map(layer => [...layer]);
  const newBiases = [...state.biases];
  
  const probs = forward(state, input);
  
  const gradient = probs.map((p, i) => {
    if (i === actionTaken) {
      return reward * (1 - p);
    }
    return reward * (-p);
  });
  
  let hidden: number[] = [];
  for (let i = 0; i < HIDDEN_SIZE; i++) {
    let sum = state.biases[i];
    for (let j = 0; j < INPUT_SIZE; j++) {
      sum += state.weights[i][j] * input[j];
    }
    hidden.push(relu(sum));
  }
  
  for (let i = 0; i < OUTPUT_SIZE; i++) {
    const outIdx = HIDDEN_SIZE + i;
    newBiases[outIdx] += state.learningRate * gradient[i];
    for (let j = 0; j < HIDDEN_SIZE; j++) {
      newWeights[outIdx][j] += state.learningRate * gradient[i] * hidden[j];
    }
  }
  
  const hiddenGradient: number[] = new Array(HIDDEN_SIZE).fill(0);
  for (let i = 0; i < OUTPUT_SIZE; i++) {
    for (let j = 0; j < HIDDEN_SIZE; j++) {
      hiddenGradient[j] += gradient[i] * state.weights[HIDDEN_SIZE + i][j];
    }
  }
  
  for (let i = 0; i < HIDDEN_SIZE; i++) {
    let sum = state.biases[i];
    for (let j = 0; j < INPUT_SIZE; j++) {
      sum += state.weights[i][j] * input[j];
    }
    const activated = sum > 0 ? 1 : 0;
    const grad = hiddenGradient[i] * activated;
    
    newBiases[i] += state.learningRate * grad;
    for (let j = 0; j < INPUT_SIZE; j++) {
      newWeights[i][j] += state.learningRate * grad * input[j];
    }
  }
  
  return {
    weights: newWeights,
    biases: newBiases,
    learningRate: state.learningRate,
    generation: state.generation
  };
}

export function blendWeights(base: NeuralState, inherited: NeuralState, blendRatio = 0.7): NeuralState {
  const newWeights = base.weights.map((layer, i) =>
    layer.map((w, j) => w * (1 - blendRatio) + inherited.weights[i][j] * blendRatio)
  );
  
  const newBiases = base.biases.map((b, i) =>
    b * (1 - blendRatio) + inherited.biases[i] * blendRatio
  );
  
  return {
    weights: newWeights,
    biases: newBiases,
    learningRate: Math.min(base.learningRate, inherited.learningRate),
    generation: inherited.generation + 1
  };
}

export function serializeNeuralState(state: NeuralState): string {
  return JSON.stringify(state);
}

export function deserializeNeuralState(json: string): NeuralState {
  return JSON.parse(json);
}
