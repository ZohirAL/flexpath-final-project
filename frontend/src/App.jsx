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
import MyRecipesPage from "./pages/MyrecipesPage.jsx";
import MyCookbooksPage from "./pages/MyCookbooksPage.jsx";
import CookbooksPage from "./pages/CookbooksPage.jsx";
import CookbookDetailPage from "./pages/CookbookDetailPage.jsx";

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
    <div>
      <Link to="/browse">Browser</Link>{" "}
      {isAuthenticated ? (
        <>
          <Link to="/my-recipes">My recipes</Link>
          {"   "}
          <Link to="/cookbooks">Cookbooks</Link>
          {"   "}
          <Link to="my-cookbooks">My cookbooks</Link>
          {"    "}

          <button onClick={handleLogout}>Log out</button>
        </>
      ) : (
        <Link to="/login">Log in</Link>
      )}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <header>
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
          <p className="navbar-brand ms-4 nav-link">You've got this!</p>

          <Nav />
        </nav>
      </header>
      <hr />
      <main>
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
          <Route path="*" element={<Navigate to="/browse" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
