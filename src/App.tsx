import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { getPrerenderedRoot } from "./lib/prerender";
import { HelmetProvider } from "react-helmet-async";
import "@/i18n";
import { lazy, Suspense } from "react";
import Index from "./pages/Index";

const ProjectList = lazy(() => import("./pages/ProjectList"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail"));
const BlogList = lazy(() => import("./pages/BlogList"));
const BlogDetail = lazy(() => import("./pages/BlogDetail"));
const NotFound = lazy(() => import("./pages/NotFound"));

import ScrollToTop from "./components/ScrollToTop";
import ScrollToTopButton from "./components/ScrollToTopButton";

const queryClient = new QueryClient();

/** While a lazy route loads, keep showing the prerendered HTML instead of a blank page. */
const PrerenderFallback = () => {
  const { pathname } = useLocation();
  const html = getPrerenderedRoot(pathname);
  return html ? <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} /> : null;
};

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
      <BrowserRouter>
          <ScrollToTop />
          <ScrollToTopButton />
          <Suspense fallback={<PrerenderFallback />}>
            <Routes>
              {/* English routes */}
              <Route path="/" element={<Index />} />
              <Route path="/project" element={<ProjectList />} />
              <Route path="/project/page/:page" element={<ProjectList />} />
              <Route path="/project/:id" element={<ProjectDetail />} />
              <Route path="/blog" element={<BlogList />} />
              <Route path="/blog/page/:page" element={<BlogList />} />
              <Route path="/blog/:id" element={<BlogDetail />} />
              
              {/* Korean routes */}
              <Route path="/ko" element={<Index />} />
              <Route path="/ko/project" element={<ProjectList />} />
              <Route path="/ko/project/page/:page" element={<ProjectList />} />
              <Route path="/ko/project/:id" element={<ProjectDetail />} />
              <Route path="/ko/blog" element={<BlogList />} />
              <Route path="/ko/blog/page/:page" element={<BlogList />} />
              <Route path="/ko/blog/:id" element={<BlogDetail />} />
              
              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
