package org.example.models;

import org.junit.jupiter.api.Test;


import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;

public class CookbookTest {

    @Test
    void testDefaultConstructor() {

        Cookbook cookbook = new Cookbook();

        assertEquals(0, cookbook.getId());
        assertNull(cookbook.getName());
        assertNull(cookbook.getDescription());
        assertNull(cookbook.getOwner());
        assertFalse(cookbook.getIsPublic());
        assertNull(cookbook.getRecipes());
    }

    @Test
    void testSettersAndGetters() {

        Cookbook cookbook = new Cookbook();

        cookbook.setId(1);
        cookbook.setName("Mediterranean Favorites");
        cookbook.setDescription("My favorite Mediterranean recipes");
        cookbook.setOwner("admin");
        cookbook.setIsPublic(true);

        assertEquals(1, cookbook.getId());
        assertEquals("Mediterranean Favorites", cookbook.getName());
        assertEquals("My favorite Mediterranean recipes", cookbook.getDescription());
        assertEquals("admin", cookbook.getOwner());
        assertTrue(cookbook.getIsPublic());
    }

    @Test
    void testSetId() {

        Cookbook cookbook = new Cookbook();
        cookbook.setId(10);

        assertEquals(10, cookbook.getId());
    }

    @Test
    void testSetName() {

        Cookbook cookbook = new Cookbook();
        cookbook.setName("Spanish Recipes");

        assertEquals("Spanish Recipes", cookbook.getName());
    }

    @Test
    void testSetOwner() {

        Cookbook cookbook = new Cookbook();
        cookbook.setOwner("admin");

        assertEquals("admin", cookbook.getOwner());
    }

    @Test
    void testSetIsPublic() {

        Cookbook cookbook = new Cookbook();
        cookbook.setIsPublic(true);

        assertTrue(cookbook.getIsPublic());

        cookbook.setIsPublic(false);

        assertFalse(cookbook.getIsPublic());
    }

    @Test
    void testSetAndGetRecipes() {

        Cookbook cookbook = new Cookbook();

        Recipe recipe1 = new Recipe();
        recipe1.setId(1);
        recipe1.setTitle("Gambas al Ajillo");

        Recipe recipe2 = new Recipe();
        recipe2.setId(2);
        recipe2.setTitle("Ratatouille");

        List<Recipe> recipes = new ArrayList<>();
        recipes.add(recipe1);
        recipes.add(recipe2);

        cookbook.setRecipes(recipes);

        assertNotNull(cookbook.getRecipes());
        assertEquals(2, cookbook.getRecipes().size());
        assertEquals("Gambas al Ajillo", cookbook.getRecipes().get(0).getTitle());
        assertEquals("Ratatouille", cookbook.getRecipes().get(1).getTitle());
    }

    @Test
    void testSetRecipesToNull() {
        Cookbook cookbook = new Cookbook();
        cookbook.setRecipes(null);
        assertNull(cookbook.getRecipes());
    }

}
