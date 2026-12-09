package org.example.controllers;

import org.example.models.Recipe;
import org.example.daos.RecipeDao;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class RecipeControllerTest {

    @Mock
    private RecipeDao recipeDao;

    @InjectMocks
    private RecipeController recipeController;

    private Principal principalFor(String username) {
        return () -> username;
    }

    private Recipe validRecipe () {
        Recipe recipe = mock(Recipe.class);
        when(recipe.getTitle()).thenReturn("Soup");
        when(recipe.getCountryId()).thenReturn(1);
        when(recipe.getCountryId()).thenReturn(2);
        return recipe;
    }

    @Test
    void getPublicRecipesReturnsRecipesFromDao () {
        List<Recipe> recipes = List.of(mock(Recipe.class));
        when(recipeDao.getPublicRecipes()).thenReturn(recipes);

        List<Recipe> res = recipeController.getPublicRecipes();

        assertSame(recipes, res);
        verify(recipeDao).getPublicRecipes();
    }

    @Test
    void getMyRecipesReturnsRecipesForLoggedInUser () {
        List<Recipe> recipes = List.of(mock(Recipe.class));
        when(recipeDao.getRecipeByOwner("alice")).thenReturn(recipes);

        var res = recipeController.getMyRecipes(principalFor("alice"));

        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertSame(recipes, res.getBody());
        verify(recipeDao).getRecipeByOwner("alice");
    }

    @Test
    void getRecipesReturnsNotFoundWhenRecipeDoesNotExist () {
        when(recipeDao.getRecipeById(100)).thenReturn(null);

        var res = recipeController.getRecipe(100);

        assertEquals(HttpStatus.NOT_FOUND, res.getStatusCode());
        verify(recipeDao).getRecipeById(100);
    }

    @Test
    void getRecipeByIdReturnsRecipeIfExists () {
        Recipe recipe = mock(Recipe.class);
        when(recipeDao.getRecipeById(1)).thenReturn(recipe);

        var res = recipeController.getRecipe(1);

        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertSame(recipe, res.getBody());
        verify(recipeDao).getRecipeById(1);
    }

    @Test
    void createRecipeReturnsUnauthorizedWhenValueOfPrincipalIsNull () {
        Recipe recipe = mock(Recipe.class);

        var res = recipeController.createRecipe(recipe, null);

        assertEquals(HttpStatus.UNAUTHORIZED, res.getStatusCode());
        verifyNoInteractions(recipeDao);
    }

    @Test
    void createRecipeReturnsBadRequestWhenTitleIsMissing () {
        Recipe recipe = mock(Recipe.class);
        when(recipe.getTitle()).thenReturn(null);

        var res = recipeController.createRecipe(recipe, principalFor("alice"));

        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
    }

    @Test
    void createRecipeReturnsCreatedRecipeAndSetsOwner () {
        Recipe recipe = mock(Recipe.class);
        when(recipe.getTitle()).thenReturn("Test Recipe");
        when(recipeDao.createRecipe(recipe)).thenReturn(recipe);

        var res = recipeController.createRecipe(recipe, principalFor("alice"));

        assertEquals(HttpStatus.CREATED, res.getStatusCode());
        assertSame(recipe, res.getBody());
        verify(recipe).setOwner("alice");
        verify(recipeDao).createRecipe(recipe);
    }

    @Test
    void updateRecipeReturnsNotFoundWhenNoRowsWhereAffected () {
        Recipe recipe = validRecipe();
        when(recipeDao.updateRecipe(recipe)).thenReturn(0);

        var res = recipeController.updateRecipe(100, recipe, principalFor("alice"));

        assertEquals(HttpStatus.NOT_FOUND, res.getStatusCode());
        verify(recipe).setId(100);
        verify(recipe).setOwner("alice");
    }

    @Test
    void updateRecipeReturnsNoContentWhenUpdated () {
        Recipe recipe = validRecipe();
        when(recipeDao.updateRecipe(recipe)).thenReturn(1);

        var res = recipeController.updateRecipe(10,recipe, principalFor("alice"));

        assertEquals(HttpStatus.NO_CONTENT, res.getStatusCode());
        verify(recipeDao).updateRecipe(recipe);
    }


    @Test
    void deleteRecipeReturnsNotFoundWhenRecipeDoesNotExist () {
        when(recipeDao.deleteRecipe(10, "alice")).thenReturn(0);

        var res = recipeController.deleteRecipe(10, principalFor("alice"));

        assertEquals(HttpStatus.NOT_FOUND, res.getStatusCode());
        verify(recipeDao).deleteRecipe(10, "alice");
    }

    @Test
    void deleteRecipeReturnsNotFoundWhenRecipeWasDeleted () {
        when(recipeDao.deleteRecipe(10, "alice")).thenReturn(1);

        var res = recipeController.deleteRecipe(10, principalFor("alice"));

        assertEquals(HttpStatus.NO_CONTENT, res.getStatusCode());
    }

    @Test
    void searchRecipesReturnsResultFromDao () {
        List<Recipe> recipes = List.of(mock(Recipe.class));
        when(recipeDao.searchPublicRecipes("chocolate", 1, 2, "TestTitle", "ASC")).thenReturn(recipes);

        var res = recipeController.searchRecipes("chocolate", 1, 2, "TestTitle", "ASC");

        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertSame(recipes, res.getBody());
        verify(recipeDao).searchPublicRecipes("chocolate", 1, 2, "TestTitle", "ASC");
    }
}
