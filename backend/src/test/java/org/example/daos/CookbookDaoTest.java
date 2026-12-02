package org.example.daos;

import org.example.models.Cookbook;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

import java.util.List;
import java.util.Map;

class CookbookDaoTest {

    private JdbcTemplate jdbcTemplate;
    private CookbookDao cookbookDao;

    @BeforeEach
    void setUp() {

        DriverManagerDataSource dataSource = new DriverManagerDataSource();
        dataSource.setDriverClassName("org.h2.Driver");
        dataSource.setUrl("jdbc:h2:mem:cookbooktest;MODE=MySQL;DB_CLOSE_DELAY=-1;DATABASE_TO_UPPER=FALSE");
        dataSource.setUsername("sa");
        dataSource.setPassword("");

        jdbcTemplate = new JdbcTemplate(dataSource);

        jdbcTemplate.execute("DROP TABLE IF EXISTS cookbook_recipes");
        jdbcTemplate.execute("DROP TABLE IF EXISTS cookbooks");
        jdbcTemplate.execute("DROP TABLE IF EXISTS recipes");
        jdbcTemplate.execute("DROP TABLE IF EXISTS countries");
        jdbcTemplate.execute("DROP TABLE IF EXISTS categories");

        jdbcTemplate.execute("CREATE TABLE countries (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL)");
        jdbcTemplate.execute("CREATE TABLE categories (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL)");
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
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (country_id) REFERENCES countries(id),
                    FOREIGN KEY (category_id) REFERENCES categories(id)
                    )
                """);
        jdbcTemplate.execute("""
                    CREATE TABLE cookbooks (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(200) NOT NULL,
                    description VARCHAR(1000),
                    is_public BOOLEAN NOT NULL,
                    owner VARCHAR(50) NOT NULL
                    )
                """);

        jdbcTemplate.execute("""
                CREATE TABLE cookbook_recipes (
                cookbook_id INT NOT NULL,
                recipe_id INT NOT NULL,
                PRIMARY KEY (cookbook_id, recipe_id),
                FOREIGN KEY (cookbook_id) REFERENCES cookbooks(id),
                FOREIGN KEY (recipe_id) REFERENCES recipes(id)
                )""");

        jdbcTemplate.update("INSERT INTO countries (name) VALUES (?)", "Italy");
        jdbcTemplate.update("INSERT INTO countries (name) VALUES (?)", "Japan");
        jdbcTemplate.update("INSERT INTO categories (name) VALUES (?)", "Dessert");
        jdbcTemplate.update("INSERT INTO categories (name) VALUES (?)", "Main");

        cookbookDao = new CookbookDao(dataSource);
    }

    private int insertRecipe(String title, String owner, int countryId, int categoryId) {

        jdbcTemplate.update(
                "INSERT INTO recipes (country_id, category_id, title, description, ingredients, instructions, prep_time, owner, is_public) "
                        +
                        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                countryId, categoryId, title, "desc", "ingredients", "instructions", 15, owner, true);
        return jdbcTemplate.queryForObject("SELECT id FROM recipes WHERE title = ?", Integer.class, title);
    }

    private int insertCookbook(String name, String owner, boolean isPublic) {

        jdbcTemplate.update(
                "INSERT INTO cookbooks (name, description, is_public, owner) VALUES (?, ?, ?, ?)",
                name, "desc", isPublic, owner);

        return jdbcTemplate.queryForObject("SELECT id FROM cookbooks WHERE name = ?", Integer.class, name);
    }

    private void linkRecipe(int cookbookId, int recipeId) {
        jdbcTemplate.update(
                "INSERT INTO cookbook_recipes (cookbook_id, recipe_id) VALUES (?, ?)",
                cookbookId, recipeId);
    }

    private int countRows(String table) {
        return jdbcTemplate.queryForObject("SELECT COUNT (*) FROM " + table, Integer.class);
    }

    @Test
    void getPublicCookbooks_returnsOnlyPublicCookbooksSortedByName() {

        insertCookbook("Juicy", "alice", true);
        insertCookbook("Apple Pie", "bob", true);
        insertCookbook("Cake", "alex", false);

        List<Cookbook> rs = cookbookDao.getPublicCookbooks();

        assertEquals(2, rs.size());
        assertEquals("Apple Pie", rs.get(0).getName());
        assertEquals("Juicy", rs.get(1).getName());
    }

    @Test
    void getPublicCookbooks_nonPublic_retursEmptyList() {

        insertCookbook("Private", "alex", false);

        assertTrue(cookbookDao.getPublicCookbooks().isEmpty());
    }

    @Test
    void getMyCookbooks_returnsOnlyOwnersCookbooks() {

        insertCookbook("Alice Private", "alice", false);
        insertCookbook("Alice Public", "alice", true);
        insertCookbook("Alex Public", "alex", true);

        List<Cookbook> rs = cookbookDao.getMyCookbooks("alice");

        assertEquals(2, rs.size());
        assertTrue(rs.stream().allMatch(c -> c.getOwner().equals("alice")));
    }

    @Test
    void getMyCookbooks_noCookbooks_returs_EmptyList() {

        assertTrue(cookbookDao.getMyCookbooks("nobody").isEmpty());
    }

    @Test
    void createCookbook_success_returnsGeneratedIdAndPersistsRow() {

        Cookbook cookbook = new Cookbook();
        cookbook.setName("Weeknight Dinners");
        cookbook.setDescription("Quick meals");
        cookbook.setIsPublic(true);
        cookbook.setOwner("alice");

        Cookbook created = cookbookDao.createCookbook(cookbook);
        int id = created.getId();

        assertTrue(id > 0);

        Map<String, Object> row = jdbcTemplate.queryForMap(
                "SELECT name, description, is_public, owner FROM cookbooks WHERE id = ?", id);

        assertEquals("Weeknight Dinners", row.get("NAME"));
        assertEquals("Quick meals", row.get("DESCRIPTION"));
        assertEquals(true, row.get("IS_PUBLIC"));
        assertEquals("alice", row.get("OWNER"));
    }

    @Test
    void createCookbook_nullName_throwsDataAccessException() {

        Cookbook cookbook = new Cookbook();
        cookbook.setName(null);
        cookbook.setDescription("desc");
        cookbook.setIsPublic(true);
        cookbook.setOwner("alice");

        assertThrows(DataAccessException.class, () -> cookbookDao.createCookbook(cookbook));
        assertEquals(0, countRows("cookbooks"));
    }

    @Test
    void updateCookbook_updatesRowsAndReturnsUpdated() {

        int id = insertCookbook("Old Name", "alice", false);

        Cookbook updated = new Cookbook();
        updated.setName("New Name");
        updated.setOwner("alice");
        updated.setIsPublic(true);
        updated.setId(id);

        assertEquals(1, cookbookDao.updateCookbook(updated));
    }

    @Test
    void updateCookbook_wrongOwner_returnsZero_LeavesCookbookUnchanged() {

        int id = insertCookbook("Original", "alice", false);

        Cookbook updated = new Cookbook();
        updated.setName("Gost");
        updated.setOwner("bob");
        updated.setIsPublic(true);
        updated.setId(id);

        assertEquals(0, cookbookDao.updateCookbook(updated));
    }

    @Test
    void deleteCookbookByOwner_removedCookbookAndReturnsOne() {

        int id = insertCookbook("To Delete", "alice", true);

        assertEquals(1, cookbookDao.deleteCookbook(id, "alice"));
        assertEquals(0, countRows("cookbooks"));
    }

    @Test
    void deleteCookbookByWrongOwner_ReturnsZero_And_CookbookKept() {

        int id = insertCookbook("To Keep", "alice", true);

        assertEquals(0, cookbookDao.deleteCookbook(id, "bob"));
        assertEquals(1, countRows("cookbooks"));
    }

    @Test
    void deleteCookbook_missingId_returnsZero() {

        assertEquals(0, cookbookDao.deleteCookbook(999, "alice"));
    }

    @Test
    void addRecipeToCookbook_ownerAndPublicRecipe_insertNewRowAndReturnsOne() {

        int cookbookId = insertCookbook("Italian", "alice", true);
        int recipeId = insertRecipe("Carbonara", "bob", 1, 2);

        assertEquals(1, cookbookDao.addRecipeToCookbook(cookbookId, recipeId, "alice"));
        assertEquals(1, countRows("cookbook_recipes"));
    }

    @Test
    void addRecipeToCookbook_ownersOwnPrivateRecipe_addsRow() {

        int cookbookId = insertCookbook("Mine", "alice", false);
        int recipeId = insertRecipe("My Delicious Carbonara", "alice", 2, 2);

        assertEquals(1, cookbookDao.addRecipeToCookbook(cookbookId, recipeId, "alice"));

    }

    @Test
    void addRecipeToCookbook_unknownRecipe_returnsZero() {

        int cookbookId = insertCookbook("Italian", "alice", true);

        assertEquals(0, cookbookDao.addRecipeToCookbook(cookbookId, 999, "alice"));
    }

    @Test
    void removeRecipeFromCookbook_owner_removesRowAndReturnsOne() {

        int cookbookId = insertCookbook("Italian", "alice", true);
        int recipeId = insertRecipe("Carbonara", "alice", 1, 2);
        linkRecipe(cookbookId, recipeId);

        assertEquals(1, cookbookDao.removeRecipeFromCookbook(cookbookId, recipeId, "alice"));
        assertEquals(0, countRows("cookbook_recipes"));

    }

    @Test
    void searchPublicCookbooks_nullArgs_defaultsToNameAsc() {

        insertCookbook("Banana", "alice", true);
        insertCookbook("Apple", "bob", true);
        insertCookbook("Hidden", "alex", false);

        List<Cookbook> rs = cookbookDao.searchPublicCookbooks(null, null, null);

        assertEquals(2, rs.size());
        assertEquals("Apple", rs.get(0).getName());
        assertEquals("Banana", rs.get(1).getName());
    }

    @Test
    void searchPublicCookbooks_noMatch_returnsEmptyList() {

        insertCookbook("Apple", "alice", true);

        assertTrue(cookbookDao.searchPublicCookbooks("Carrot", "name", "ASC").isEmpty());
    }

}
