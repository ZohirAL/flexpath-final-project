package org.example.daos;

import static org.junit.jupiter.api.Assertions.*;

import org.example.exceptions.DaoException;
import org.example.exceptions.DuplicateUsernameException;
import org.example.models.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;


import java.util.List;

public class UserDaoTest {

    private DriverManagerDataSource dataSource;
    private JdbcTemplate jdbcTemplate;
    private PasswordEncoder passwordEncoder;
    private UserDao userDao;

    @BeforeEach
    void setUp() {
        dataSource = new DriverManagerDataSource();
        dataSource.setDriverClassName("org.h2.Driver");
        dataSource.setUrl("jdbc:h2:mem:userdaostest;DB_CLOSE_DELAY=-1");
        dataSource.setUsername("sa");
        dataSource.setPassword("");

        jdbcTemplate = new JdbcTemplate(dataSource);

        jdbcTemplate.execute("DROP TABLE IF EXISTS roles");
        jdbcTemplate.execute("DROP TABLE IF EXISTS users");
        jdbcTemplate.execute("CREATE TABLE users (username VARCHAR(50) PRIMARY KEY, password VARCHAR(200) NOT NULL)");
        jdbcTemplate.execute(
                "CREATE TABLE roles (username VARCHAR(50) NOT NULL, role VARCHAR(50) NOT NULL, PRIMARY KEY (username, role))");

        passwordEncoder = new BCryptPasswordEncoder();
        userDao = new UserDao(dataSource, passwordEncoder);
    }

    private void insertUser(String username, String hashedPassword) {
        jdbcTemplate.update("INSERT INTO users (username, password) VALUES (?, ?)", username, hashedPassword);
    }

    @Test
    void getUsers_returnAllUsersOrderedByUsername() {
        insertUser("bob", "hash-bob");
        insertUser("alice", "hash-alice");

        List<User> users = userDao.getUsers();

        assertEquals(2, users.size());
        assertEquals("alice", users.get(0).getUsername());
        assertEquals("bob", users.get(1).getUsername());
    }

    @Test
    void getUsers_emptyTable_returnsEmptyList() {
        assertTrue(userDao.getUsers().isEmpty());
    }

    @Test
    void getUserByUsername_existingUser_returnsUser() {
        insertUser("alice", "hash-alice");

        User user = userDao.getUserByUsername("alice");

        assertNotNull(user);
        assertEquals("alice", user.getUsername());
        assertEquals("hash-alice", user.getPassword());
    }

    @Test
    void getUserByUsername_missingUser_returnsNull() {
        assertNull(userDao.getUserByUsername("noOne"));
    }

    @Test
    void createUser_storesHashedPasswordAndDefaultRole() {

        User created = userDao.createUser(new User("zohir", "secret"));

        assertNotNull(created.getPassword());
        assertEquals("zohir", created.getUsername());
        assertNotEquals("secret", created.getPassword());
        assertTrue(passwordEncoder.matches("secret", created.getPassword()));
        assertEquals(List.of("USER"), userDao.getRoles("zohir"));
    }

    @Test
    void createUser_duplicateUsername_throwsDuplicateUsernameException() {

        userDao.createUser(new User("zohir", "secret"));

        DuplicateUsernameException ex = assertThrows(DuplicateUsernameException.class,
                () -> userDao.createUser(new User("zohir", "otherSecret")));

        assertTrue(ex.getMessage().contains("zohir"));
    }

    @Test
    void updatePassword_existingUser_updatesHash() {

        insertUser("dave", "old-hash");

        User updated = userDao.updatePassword(new User("dave", "newPassword"));

        assertNotNull(updated);
        assertEquals("dave", updated.getUsername());
        assertNotEquals("old-hash", updated.getPassword());
        assertTrue(passwordEncoder.matches("newPassword", updated.getPassword()));
    }

    @Test
    void updatePassword_unknownUser_throwsDaoException() {
        assertThrows(DaoException.class, () -> userDao.updatePassword(new User("boo", "pswd")));
    }

    @Test
    void deleteUser_existingUser_returnsOneAndRemovesUser() {
        insertUser("david", "hashpswd");

        assertEquals(1, userDao.deleteUser("david"));
        assertNull(userDao.getUserByUsername("david"));
    }

    @Test
    void deleteUser_missingUser_returnsZero() {
        assertEquals(0, userDao.deleteUser("noOne"));
    }

    @Test
    void getRoles_returnsAssignedRoles() {
        insertUser("mark", "hash");
        userDao.addRole("mark", "ADMIN");
        userDao.addRole("mark", "MANAGER");

        List<String> roles = userDao.getRoles("mark");

        assertEquals(2, roles.size());
        assertTrue(roles.contains("ADMIN"));
        assertTrue(roles.contains("MANAGER"));
    }

    @Test
    void getRoles_userWithoutRoles_returnsEmptyList() {
        assertTrue(userDao.getRoles("nobody").isEmpty());
    }

    @Test
    void addRole_newRole_addsRole() {

        List<String> roles = userDao.addRole("grace", "ADMIN");

        assertEquals(List.of("ADMIN"), roles);
    }

    @Test
    void AddRole_duplicateRole_isIgnoredAndReturnsExistingRoles() {

        userDao.addRole("jimmy", "ADMIN");
        List<String> roles = userDao.addRole("jimmy", "ADMIN");

        assertEquals(List.of("ADMIN"), roles);
    }

    @Test
    void deleteRole_ExistingRole_returnsOneAndRemovesRole() {
        userDao.addRole("emma", "ADMIN");

        assertEquals(1, userDao.deleteRole("emma", "ADMIN"));
        assertTrue(userDao.getRoles("emma").isEmpty());
    }

    @Test
    void deleteRole_missingRole_returnsZero() {
        assertEquals(0, userDao.deleteRole("emma", "ADMIN"));
    }
}
