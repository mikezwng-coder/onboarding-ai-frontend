import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { ArticleDetailPage } from "./pages/ArticleDetailPage";
import { HomePage } from "./pages/HomePage";
import { ProfilePage } from "./pages/ProfilePage";
import { RecommendationsPage } from "./pages/RecommendationsPage";
import { SignUpPage } from "./pages/SignUpPage";

/** Legacy path: /recommendations/:userId → /articles/u/:userId */
function RedirectLegacyRecommendations() {
  const { userId } = useParams();
  return <Navigate to={`/articles/u/${userId}`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/signup" element={<SignUpPage />} />
      <Route path="/profile/:userId" element={<ProfilePage />} />
      <Route path="/articles/u/:userId" element={<RecommendationsPage />} />
      <Route path="/recommendations/:userId" element={<RedirectLegacyRecommendations />} />
      <Route path="/articles/:articleId" element={<ArticleDetailPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
