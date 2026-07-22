import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';

const TopicPage = lazy(() => import('./pages/TopicPage'));
const QuizPage = lazy(() => import('./pages/QuizPage'));
const GamesHubPage = lazy(() => import('./pages/GamesHubPage'));
const MatchGamePage = lazy(() => import('./pages/MatchGamePage'));
const SpeedRoundPage = lazy(() => import('./pages/SpeedRoundPage'));
const ScramblePage = lazy(() => import('./pages/ScramblePage'));
const ReviewPage = lazy(() => import('./pages/ReviewPage'));
const MockTestPage = lazy(() => import('./pages/MockTestPage'));
const PixelModePage = lazy(() => import('./pages/PixelModePage'));

function RouteFallback() {
  return <p className="text-sm text-gray-400 py-10 text-center">Loading…</p>;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route
          path="/topic/:slug"
          element={
            <Suspense fallback={<RouteFallback />}>
              <TopicPage />
            </Suspense>
          }
        />
        <Route
          path="/topic/:slug/quiz"
          element={
            <Suspense fallback={<RouteFallback />}>
              <QuizPage />
            </Suspense>
          }
        />
        <Route
          path="/topic/:slug/games"
          element={
            <Suspense fallback={<RouteFallback />}>
              <GamesHubPage />
            </Suspense>
          }
        />
        <Route
          path="/topic/:slug/games/match"
          element={
            <Suspense fallback={<RouteFallback />}>
              <MatchGamePage />
            </Suspense>
          }
        />
        <Route
          path="/topic/:slug/games/speed"
          element={
            <Suspense fallback={<RouteFallback />}>
              <SpeedRoundPage />
            </Suspense>
          }
        />
        <Route
          path="/topic/:slug/games/scramble"
          element={
            <Suspense fallback={<RouteFallback />}>
              <ScramblePage />
            </Suspense>
          }
        />
        <Route
          path="/mock-test"
          element={
            <Suspense fallback={<RouteFallback />}>
              <MockTestPage />
            </Suspense>
          }
        />
        <Route
          path="/pixel-mode"
          element={
            <Suspense fallback={<RouteFallback />}>
              <PixelModePage />
            </Suspense>
          }
        />
        <Route
          path="/review"
          element={
            <Suspense fallback={<RouteFallback />}>
              <ReviewPage />
            </Suspense>
          }
        />
      </Route>
    </Routes>
  );
}
