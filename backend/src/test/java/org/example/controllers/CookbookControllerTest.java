package org.example.controllers;

import org.example.daos.CookbookDao;
import org.example.models.Cookbook;
import org.example.models.Recipe;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.security.Principal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
public class CookbookControllerTest {

    private CookbookDao cookbookDao;
    private CookbookController cookbookController;

    @BeforeEach
    void setUp() {
        cookbookDao = mock(CookbookDao.class);
        cookbookController = new CookbookController(cookbookDao);
    }

    private Principal principalFor(String username) {
        return () -> username;
    }

    private Cookbook validCookbook() {
        Cookbook cookbook = mock(Cookbook.class);
        when(cookbook.getName()).thenReturn("Weeknight meals");
        return cookbook;
    }

    @Test
    void getPublicCookbooksReturnsCookbooksFromDao() {
        List<Cookbook> cookbooks = List.of(mock(Cookbook.class));
        when(cookbookDao.getPublicCookbooks()).thenReturn(cookbooks);

        var res = cookbookController.getPublicCookbooks();

        assertEquals(200, res.getStatusCode().value());
        assertSame(cookbooks, res.getBody());
    }

    @Test
    void getMyCookbooksReturnsCookbooksForLoggedInUser() {
        List<Cookbook> cookbooks = List.of(mock(Cookbook.class));
        when(cookbookDao.getMyCookbooks("alice")).thenReturn(cookbooks);

        var res = cookbookController.getMyCookbooks(principalFor("alice"));

        assertEquals(200, res.getStatusCode().value());
        assertSame(cookbooks, res.getBody());
        verify(cookbookDao).getMyCookbooks("alice");
    }

    @Test
    void getMyCookbooksReturnsUnauthorizedIfValueOfPrincipalIsNull() {
        var res = cookbookController.getMyCookbooks(null);

        assertEquals(401, res.getStatusCode().value());
    }

    @Test
    void getCookbookByIdReturnsNotFoundWhenCookbookIsMissing () {
        when(cookbookDao.getCookbookById(3, "alice")).thenReturn(null);

        var res = cookbookController.getCookbookById(3, principalFor("alice"));

        assertEquals(404, res.getStatusCode().value());
        verify(cookbookDao).getCookbookById(3, "alice");
    }

    @Test
    void getCookbookByIdAllowsNullPrincipal () {
        Cookbook cookbook = mock(Cookbook.class);
        when(cookbookDao.getCookbookById(3, null)).thenReturn(cookbook);

        var res = cookbookController.getCookbookById(3, null);

        assertEquals(200, res.getStatusCode().value());
        assertSame(cookbook, res.getBody());
        verify(cookbookDao).getCookbookById(3, null);
    }

    @Test
    void getCookbookRecipeReturnsRecipesWhenCookbookExists () {
        Cookbook cookbook = mock(Cookbook.class);
        when(cookbookDao.getCookbookById(3, "alice")).thenReturn(cookbook);
        List<Recipe> recipes = List.of(mock(Recipe.class));
        when(cookbookDao.getCookbookRecipes(3, "alice")).thenReturn(recipes);

        var res = cookbookController.getCookbookRecipes(3, principalFor("alice"));

        assertEquals(200, res.getStatusCode().value());
        assertSame(recipes, res.getBody());
        verify(cookbookDao).getCookbookRecipes(3, "alice");
    }

    @Test
    void getCookbookRecipesDoesNotAllowAccessWhenCookbookDoesNotExist () {
        when(cookbookDao.getCookbookById(3, "alice")).thenReturn(null);

        var res = cookbookController.getCookbookRecipes(3, principalFor("alice"));

        assertEquals(404, res.getStatusCode().value());
        verify(cookbookDao).getCookbookById(3, "alice");
    }

    @Test
    void createCookbookReturnsUnauthorizedWhenValueOfPrincipalIsNull () {
        Cookbook cookbook = mock(Cookbook.class);

        var res = cookbookController.createCookbook(cookbook, null);

        assertEquals(401, res.getStatusCode().value());
        verifyNoInteractions(cookbookDao);
    }

    @Test
    void createCookbookReturnsBadRequestWhenNameIsMissingOrBlank () {
        Cookbook cookbook = mock(Cookbook.class);
        when(cookbook.getName()).thenReturn(" ");

        var res = cookbookController.createCookbook(cookbook, principalFor("alice"));

        assertEquals(400, res.getStatusCode().value());
        verifyNoInteractions(cookbookDao);
    }

    @Test
    void createCookbookReturnsCreatedCookbookAndSetsOwner () {
        Cookbook cookbook = validCookbook();
        when(cookbookDao.createCookbook(cookbook)).thenReturn(cookbook);

        var res = cookbookController.createCookbook(cookbook, principalFor("alice"));

        assertEquals(201, res.getStatusCode().value());
        assertSame(cookbook, res.getBody());
        verify(cookbook).setOwner("alice");
        verify(cookbookDao).createCookbook(cookbook);
    }

    @Test
    void addRecipeToCookbookReturnsUnauthorizedWhenValueOfPrincipalIsNull () {
        var res = cookbookController.addRecipeToCookbook(3, 5, null);

        assertEquals(401, res.getStatusCode().value());
        verifyNoInteractions(cookbookDao);
    }

    @Test
    void addRecipeToCookbookReturnsNotFoundWhenCookbookDoesNotExist () {
        when(cookbookDao.getCookbookById(3, "alice")).thenReturn(null);

        var res = cookbookController.addRecipeToCookbook(3, 5, principalFor("alice"));

        assertEquals(404, res.getStatusCode().value());

    }

    @Test
    void addRecipeToCookbookReturnsNoContentWhenSuccessful () {
        when(cookbookDao.addRecipeToCookbook(3, 5, "alice")).thenReturn(1);

        var res = cookbookController.addRecipeToCookbook(3, 5, principalFor("alice"));

        assertEquals(204, res.getStatusCode().value());
        verify(cookbookDao).addRecipeToCookbook(3, 5, "alice");
    }

    @Test
    void removeRecipeFromCookbookReturnsNoContentWhenSuccessful () {
        when(cookbookDao.removeRecipeFromCookbook(3, 5, "alice")).thenReturn(1);

        var res = cookbookController.removeRecipeFromCookbook(3, 5, principalFor("alice"));

        assertEquals(204, res.getStatusCode().value());
        verify(cookbookDao).removeRecipeFromCookbook(3, 5, "alice");
    }

    @Test
    void updateCookbookReturnsCookbookWhenSuccessful () {
        Cookbook cookbook = validCookbook();
        when(cookbookDao.updateCookbook(cookbook)).thenReturn(1);

        var res = cookbookController.updateCookbook(3, cookbook, principalFor("alice"));

        assertEquals(204, res.getStatusCode().value());
        verify(cookbook).setId(3);
        verify(cookbook).setOwner("alice");
        verify(cookbookDao).updateCookbook(cookbook);
    }

    @Test
    void deleteCookbookReturnsNoContentWhenSuccessful () {
        when(cookbookDao.deleteCookbook(3, "alice")).thenReturn(1);

        var res = cookbookController.deleteCookbook(3, principalFor("alice"));

        assertEquals(204, res.getStatusCode().value());
        verify(cookbookDao).deleteCookbook(3, "alice");
    }

    @Test
    void deleteCookbookReturnsNotFoundWhenCookbookDoesNotExist () {
        when(cookbookDao.deleteCookbook(3, "alice")).thenReturn(0);

        var res = cookbookController.deleteCookbook(3, principalFor("alice"));

        assertEquals(404, res.getStatusCode().value());
        verify(cookbookDao).deleteCookbook(3, "alice");
    }

    @Test
    void searchCookbookReturnsResultsFromDao () {
        List<Cookbook> cookbooks = List.of(mock(Cookbook.class));
        when(cookbookDao.searchPublicCookbooks("meals", "name", "ASC")).thenReturn(cookbooks);

        var res = cookbookController.searchCookbook("meals", "name", "ASC");

        assertEquals(200, res.getStatusCode().value());
        assertSame(cookbooks, res.getBody());
        verify(cookbookDao).searchPublicCookbooks("meals", "name", "ASC");
    }
}
