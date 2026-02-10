import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import BucketList from "@/pages/BucketList";
import Notes from "@/pages/Notes";
import Games from "@/pages/Games";
import Quizzes from "@/pages/Quizzes";
import AppShell from "@/components/AppShell";
import { ThemeProvider } from "next-themes";
import { HelmetProvider } from "react-helmet-async";

function Router() {
  return (
    <Switch>
      <Route path="/">
        <AppShell>
          <Home />
        </AppShell>
      </Route>

      <Route path="/bucket-list">
        <AppShell>
          <BucketList />
        </AppShell>
      </Route>

      <Route path="/notes">
        <AppShell>
          <Notes />
        </AppShell>
      </Route>

      <Route path="/games">
        <AppShell>
          <Games />
        </AppShell>
      </Route>

      <Route path="/quizzes">
        <AppShell>
          <Quizzes />
        </AppShell>
      </Route>

      <Route>
        <AppShell>
          <NotFound />
        </AppShell>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <HelmetProvider>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}

export default App;
