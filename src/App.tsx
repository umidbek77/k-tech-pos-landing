import {Toaster} from "@/components/ui/toaster";
import {Toaster as Sonner} from "@/components/ui/sonner";
import {TooltipProvider} from "@/components/ui/tooltip";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import {BrowserRouter, Route, Routes} from "react-router-dom";

import {createTheme, CssBaseline, ThemeProvider as MuiThemeProvider,} from "@mui/material";

import {ThemeProvider as NextThemesProvider, useTheme,} from "next-themes";

import {LanguageProvider} from "@/contexts/LanguageContext";

import Index from "./pages/Index";
import ActivatePage from "./pages/ActivatePage";
import NotFound from "./pages/NotFound";

import {useMemo} from "react";

const queryClient = new QueryClient();

function MuiThemeWrapper({
                           children,
                         }: {
  children: React.ReactNode;
}) {
  const { resolvedTheme } = useTheme();

  const muiTheme = useMemo(
      () =>
          createTheme({
            palette: {
              mode: resolvedTheme === "dark" ? "dark" : "light",
            },
          }),
      [resolvedTheme]
  );

  return (
      <MuiThemeProvider theme={muiTheme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
  );
}

const App = () => (
    <QueryClientProvider client={queryClient}>
      <NextThemesProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
      >
        <MuiThemeWrapper>
          <LanguageProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />

              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/activate" element={<ActivatePage />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </TooltipProvider>
          </LanguageProvider>
        </MuiThemeWrapper>
      </NextThemesProvider>
    </QueryClientProvider>
);

export default App;