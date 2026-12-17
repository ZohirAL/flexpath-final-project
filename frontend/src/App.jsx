import {
  BrowserRouter,
  Navigate,
  useNavigate,
  Routes,
  Route,
  Link,
} from "react-router-dom";
import { useAuth } from "./auth/authContext.jsx";
import RequireAuth from "./auth/requireAuth.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import BrowserPage from "./pages/BrowserPage.jsx";
import RecipeDetail from "./pages/RecipeDetail.jsx";
import MyRecipesPage from "./pages/MyRecipesPage.jsx";
import MyCookbooksPage from "./pages/MyCookbooksPage.jsx";
import CookbooksPage from "./pages/CookbooksPage.jsx";
import CookbookDetailPage from "./pages/CookbookDetailPage.jsx";
import RecipeForm from "./forms/RecipeForm.jsx";
import CookbookForm from "./forms/CookbookForm.jsx";
import "./style.css";

function Nav() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  console.log("Nav auth state:", {
    isAuthenticated,
    localStorageToken: localStorage.getItem("flexpath_token"),
  });

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };
  return (
    <div className="app-nav-inner">
      <div className="app-nav-links">
        <Link to="/browse">Browser</Link>{" "}
        {isAuthenticated ? (
          <>
            <Link to="/my-recipes">My recipes</Link>
            <Link to="/cookbooks">Cookbooks</Link>
            <Link to="my-cookbooks">My cookbooks</Link>
          </>
        ) : (
          <Link to="/login">Log in</Link>
        )}
      </div>
      {isAuthenticated && (
        <button className="logout-button" type="button" onClick={handleLogout}>
          Log out
        </button>
      )}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <header>
        <nav className="navbar navbar-expand-lg sticky-top app-navbar">
          <Nav />
        </nav>
      </header>
      <hr />
      <main className="app-main">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/browse"
            element={
              <RequireAuth>
                <BrowserPage />
              </RequireAuth>
            }
          />
          <Route
            path="/my-recipes"
            element={
              <RequireAuth>
                <MyRecipesPage />
              </RequireAuth>
            }
          />
          <Route
            path="/recipes/:id"
            element={
              <RequireAuth>
                <RecipeDetail />
              </RequireAuth>
            }
          />
          <Route
            path="/cookbooks"
            element={
              <RequireAuth>
                <CookbooksPage />
              </RequireAuth>
            }
          />
          <Route
            path="/cookbooks/:id"
            element={
              <RequireAuth>
                <CookbookDetailPage />
              </RequireAuth>
            }
          />
          <Route
            path="/my-cookbooks"
            element={
              <RequireAuth>
                <MyCookbooksPage />
              </RequireAuth>
            }
          />
          <Route path="/recipes/new" element={<RecipeForm />} />
          <Route path="/recipes/:id/edit" element={<RecipeForm />} />
          <Route path="/cookbooks/new" element={<CookbookForm />} />
          <Route path="/cookbooks/:id/edit" element={<CookbookForm />} />
          <Route path="*" element={<Navigate to="/browse" replace />} />
          
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
