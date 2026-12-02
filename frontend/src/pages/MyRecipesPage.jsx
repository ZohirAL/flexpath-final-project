import { useState, useEffect } from "react";
import { recipeApi } from "../api/recipeApi";
import RecipeList from "../components/RecipeList";

export default function MyRecipesPage (){

    const [recipes, setRecipes] = useState([]);
    const [error, setError] = useState("");

    useEffect( () => {
        recipeApi
        .getMine()
        .then( (data) => setRecipes(Array.isArray(data) ? data : []))
        .catch( (err) => setError(err.message));
    }, []);

    if (error) {
        return <p role="alert">{error}</p>;
    }

    return (
        <section>
            <h1>recipes</h1>
            <RecipeList recipes={recipes} />
        </section>
    );

}