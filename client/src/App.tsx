import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import TitleScreen from "@/pages/TitleScreen";
import SinglePlayerMenu from "@/pages/SinglePlayerMenu";
import Home from "@/pages/Home";
import ExperimentMode from "@/pages/ExperimentMode";
import LobbyBrowser from "@/pages/LobbyBrowser";
import LobbyRoom from "@/pages/LobbyRoom";
import MultiplayerGame from "@/pages/MultiplayerGame";

function Router() {
  return (
    <Switch>
      <Route path="/" component={TitleScreen}/>
      <Route path="/singleplayer" component={SinglePlayerMenu}/>
      <Route path="/game" component={Home}/>
      <Route path="/experiment" component={ExperimentMode}/>
      <Route path="/lobbies" component={LobbyBrowser}/>
      <Route path="/lobby/:id" component={LobbyRoom}/>
      <Route path="/multiplayer/:lobbyId" component={MultiplayerGame}/>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
