package org.example.daos;

import org.example.models.Recipe;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

import java.time.LocalDateTime;
import java.util.List;

public class RecipeDaoTest {

    private JdbcTemplate jdbcTemplate;
    private RecipeDao recipeDao;

    @BeforeEach
    void setUp() {
        DriverManagerDataSource dataSource = new DriverManagerDataSource();
        dataSource.setDriverClassName("org.h2.Driver");
        dataSource.setUrl("jdbc:h2:mem:userdaostest;DB_CLOSE_DELAY=-1");
        dataSource.setUsername("sa");
        dataSource.setPassword("");

        jdbcTemplate = new JdbcTemplate(dataSource);

        jdbcTemplate.execute("DROP TABLE IF EXISTS recipes");
        jdbcTemplate.execute("DROP TABLE IF EXISTS countries");
        jdbcTemplate.execute("DROP TABLE IF EXISTS categories");

        jdbcTemplate.execute("CREATE TABLE countries (id INT PRIMARY KEY, name VARCHAR(100) NOT NULL)");
        jdbcTemplate.execute("CREATE TABLE categories (id INT PRIMARY KEY, name VARCHAR(100) NOT NULL)");
        jdbcTemplate.execute("""
                    CREATE TABLE recipes (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    country_id INT,
                    category_id INT,
                    title VARCHAR(200) NOT NULL,
                    description VARCHAR(1000),
                    ingredients VARCHAR(2000),
                    instructions VARCHAR(4000),
                    prep_time INT,
                    owner VARCHAR(50) NOT NULL,
                    is_public BOOLEAN NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                """);

        jdbcTemplate.update("INSERT INTO countries (id, name) VALUES (1, 'Italy')");
        jdbcTemplate.update("INSERT INTO countries (id, name) VALUES (2, 'Japan')");
        jdbcTemplate.update("INSERT INTO categories (id, name) VALUES (1, 'Dessert')");
        jdbcTemplate.update("INSERT INTO categories (id, name) VALUES (2, 'Main')");

        recipeDao = new RecipeDao(dataSource);
    }

    private int insertRecipe(String title, String owner, boolean isPublic, LocalDateTime createAt, Integer countryId,
            Integer categoryId, Integer prepTime) {

        jdbcTemplate.update(
                """
                        INSERT INTO recipes (
                        country_id, category_id, title, description, ingredients, instructions, prep_time, owner, is_Public, created_at)
                        VALUES (?, ?, ?, 'desc', 'ing', 'inst', ?, ?, ?, ?)
                        """,
                countryId, categoryId, title, prepTime, owner, isPublic, createAt);
        return jdbcTemplate.queryForObject("SELECT MAX(id) FROM recipes", Integer.class);

    }

    private Recipe newRecipe(String title, String owner, boolean isPublic) {

        Recipe recipe = new Recipe();
        recipe.setTitle(title);
        recipe.setDescription("A description");
        recipe.setIngredients("Flour, eggs");
        recipe.setInstructions("Mix and bake");
        recipe.setPrepTime(30);
        recipe.setCountryId(1);
        recipe.setCategoryId(1);
        recipe.setOwner(owner);
        recipe.setIsPublic(isPublic);

        return recipe;
    }

    @Test
    void getPublicRecipes_returnsOnlyPublicRecipesNewestFirst() {
        insertRecipe("Old Public", "alice", true, LocalDateTime.of(2024, 1, 1, 10, 0), 1, 1, 20);
        insertRecipe("New Public", "bob", true, LocalDateTime.of(2025, 1, 1, 10, 0), 1, 1, 20);
        insertRecipe("Private", "alex", false, LocalDateTime.of(2026, 1, 1, 10, 0), 1, 1, 20);

        List<Recipe> recipes = recipeDao.getPublicRecipes();

        assertEquals(2, recipes.size());
        assertEquals("New Public", recipes.get(0).getTitle());
        assertEquals("Old Public", recipes.get(1).getTitle());
    }

    @Test
    void getPublicRecipes_noPublicRecipes_returnsEmptyList() {

        insertRecipe("Private", "alex", false, LocalDateTime.now(), 1, 1, 20);

        assertTrue(recipeDao.getPublicRecipes().isEmpty());
    }

    @Test
    void getRecipByOwner_returnsOnlyThatOwnerRecipesNewestFirst() {
        insertRecipe("Alice Old", "alice", false, LocalDateTime.of(2024, 1, 1, 10, 0), 1, 1, 20);
        insertRecipe("Alice New", "alice", true, LocalDateTime.of(2025, 1, 1, 10, 0), 1, 1, 20);
        insertRecipe("Alex recipe", "alex", true, LocalDateTime.of(2025, 6, 1, 10, 0), 1, 1, 20);

        List<Recipe> recipes = recipeDao.getRecipeByOwner("alice");

        assertEquals(2, recipes.size());
        assertEquals("Alice New", recipes.get(0).getTitle());
        assertEquals("Alice Old", recipes.get(1).getTitle());
    }

    @Test
    void getRecipeById_existingRecipe_returnsRecipeWithCountryAndCategoryName() {

        int id = insertRecipe("Tiramisu", "alice", true, LocalDateTime.now(), 1, 1, 45);

        Recipe recipe = recipeDao.getRecipeById(id);

        assertNotNull(recipe);
        assertEquals(id, recipe.getId());
        assertEquals("Tiramisu", recipe.getTitle());
        assertEquals("Italy", recipe.getCountryName());
        assertEquals("Dessert", recipe.getCategoryName());
        assertEquals(45, recipe.getPrepTime());
        assertTrue(recipe.getIsPublic());
        assertNotNull(recipe.getCreatedAt());
    }

    @Test
    void getRecipeById_missingRecipe_returnsNull() {

        assertNull(recipeDao.getRecipeById(999));
    }

    @Test
    void createRecipe_savesAndReturnsRecipeWithGeneratedId() {

        Recipe created = recipeDao.createRecipe(newRecipe("Pasta", "alice", true));

        assertNotNull(created);
        assertTrue(created.getId() > 0);
        assertEquals("Pasta", created.getTitle());
        assertEquals("alice", created.getOwner());
        assertEquals("Italy", created.getCountryName());
        assertEquals("Dessert", created.getCategoryName());
        assertTrue(created.getIsPublic());
    }

    @Test
    void updateRecipe_matchingOwner_updatesAndReturnsOne() {

        Recipe created = recipeDao.createRecipe(newRecipe("Old Title", "alice", false));

        created.setTitle("New Title");
        created.setIsPublic(true);
        created.setCountryId(2);
        int rows = recipeDao.updateRecipe(created);

        assertEquals(1, rows);

        Recipe updated = recipeDao.getRecipeById(created.getId());
        assertEquals("New Title", updated.getTitle());
        assertTrue(updated.getIsPublic());
        assertEquals("Japan", updated.getCountryName());
    }

    @Test
    void updateRecipe_wrongOwner_returnsZeroAndDoesNotChange() {
        Recipe created = recipeDao.createRecipe(newRecipe("Original", "alice", false));

        created.setOwner("John");
        created.setTitle("Copy");

        int rows = recipeDao.updateRecipe(created);

        assertEquals(0, rows);
        assertEquals("Original", recipeDao.getRecipeById(created.getId()).getTitle());
    }

    @Test
    void deleteRecipe_matchingOwner_returnsOneAndDeletesRecipe() {

        Recipe created = recipeDao.createRecipe(newRecipe("To Delete", "alice", true));

        assertEquals(1, recipeDao.deleteRecipe(created.getId(), "alice"));
        assertNull(recipeDao.getRecipeById(created.getId()));
    }

    @Test
    void deleteRecipe_wrongOwner_returnsZeroAndKeepsRecipe() {

        Recipe created = recipeDao.createRecipe(newRecipe("To Keep", "alice", true));

        assertEquals(0, recipeDao.deleteRecipe(created.getId(), "micha"));
        assertNotNull(recipeDao.getRecipeById(created.getId()));
    }

    @Test
    void searchPublicRecipes_noFilters_returnsPublicRecipesSortedByTitleAsc() {

        insertRecipe("Banana Bread", "alice", true, LocalDateTime.now(), 1, 1, 60);
        insertRecipe("Apple Pie", "bob", true, LocalDateTime.now(), 1, 1, 50);
        insertRecipe("Cherry Cake", "alex", false, LocalDateTime.now(), 1, 1, 40);

        List<Recipe> rs = recipeDao.searchPublicRecipes(null, null, null, null, null);

        assertEquals(2, rs.size());
        assertEquals("Apple Pie", rs.get(0).getTitle());
        assertEquals("Banana Bread", rs.get(1).getTitle());
    }

    @Test
    void searchPublicRecipes_titleFilter_matchesPartialTitleAndIgnoreBlank() {

        insertRecipe("Chocolate Cake", "alice", true, LocalDateTime.now(), 1, 1, 60);
        insertRecipe("Vanilla Cake", "bob", true, LocalDateTime.now(), 1, 1, 50);
        insertRecipe("Sushi", "alex", true, LocalDateTime.now(), 1, 1, 30);

        List<Recipe> cakes = recipeDao.searchPublicRecipes("  Cake ", null, null, null, null);
        List<Recipe> blankTitle = recipeDao.searchPublicRecipes("   ", null, null, null, null);

        assertEquals(2, cakes.size());
        assertEquals(3, blankTitle.size());
    }

    @Test
    void searchPublicRecipes_sortedByPrepTimeDesc_orderedByPrepTime() {

        insertRecipe("Quick", "alice", true, LocalDateTime.now(), 1, 1, 10);
        insertRecipe("Slow", "bob", true, LocalDateTime.now(), 1, 1, 110);
        insertRecipe("Medium", "alex", true, LocalDateTime.now(), 1, 1, 60);

        List<Recipe> rs = recipeDao.searchPublicRecipes(null, null, null, "prepTime", "DESC");

        assertEquals("Slow", rs.get(0).getTitle());
        assertEquals("Medium", rs.get(1).getTitle());
        assertEquals("Quick", rs.get(2).getTitle());
    }

    @Test
    void searchPublicRecipes_invalidSortAndDirection_fallsBackToTitleAsc() {

        insertRecipe("Banana", "alice", true, LocalDateTime.now(), 1, 1, 10);
        insertRecipe("Apple", "bob", true, LocalDateTime.now(), 1, 1, 20);

        List<Recipe> rs = recipeDao.searchPublicRecipes(null, null, null, "host; DROP TABLE recipes", "sideways");

        assertEquals("Apple", rs.get(0).getTitle());
        assertEquals("Banana", rs.get(1).getTitle());
    }

}
