package org.example.models;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

public class RecipeTest {
    @Test 
    void testDefaultConstructor() {
        Recipe recipe = new Recipe();
        assertNull(recipe.getId());
        assertNull(recipe.getTitle());
        assertNull(recipe.getDescription());
        assertNull(recipe.getIngredients());
        assertNull(recipe.getInstructions());
        assertNull(recipe.getPrepTime());
        assertNull(recipe.getCountryId());
        assertNull(recipe.getCategoryId());
        assertNull(recipe.getCountryName());
        assertNull(recipe.getCategoryName());
        assertNull(recipe.getOwner());
        assertNull(recipe.getCreatedAt());

        assertFalse(recipe.getIsPublic());
    }

    @Test 
    void testSettersAndGetters() {
        Recipe recipe = new Recipe();

        recipe.setId(1);
        recipe.setTitle("Gambas al Ajillo");
        recipe.setDescription("Spanish garlic shrimp");
        recipe.setIngredients("Shrimp, garlic, olive oil");
        recipe.setInstructions("Cook shrimp with garlic");
        recipe.setPrepTime(20);
        recipe.setCountryId(1);
        recipe.setCategoryId(1);
        recipe.setCountryName("Spain");
        recipe.setCategoryName("Seafood");
        recipe.setOwner("admin");
        recipe.setIsPublic(true);

        assertEquals(1, recipe.getId());
        assertEquals("Gambas al Ajillo", recipe.getTitle());
        assertEquals("Spanish garlic shrimp", recipe.getDescription());
        assertEquals("Shrimp, garlic, olive oil", recipe.getIngredients());
        assertEquals("Cook shrimp with garlic", recipe.getInstructions());
        assertEquals(20, recipe.getPrepTime());
        assertEquals(1, recipe.getCountryId());
        assertEquals(1, recipe.getCategoryId());
        assertEquals("Spain", recipe.getCountryName());
        assertEquals("Seafood", recipe.getCategoryName());
        assertEquals("admin", recipe.getOwner());
        assertTrue(recipe.getIsPublic());
    }

}
