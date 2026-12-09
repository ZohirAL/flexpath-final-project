package org.example.controllers;


import org.example.models.User;
import org.example.daos.UserDao;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;


public class UserControllerTest {

        private UserDao userDao;
        private UserController userController;

        @BeforeEach
        void setUp() {
            userDao = mock(UserDao.class);
            userController = new UserController();
            userController.userDao = userDao;
        }

        @Test
        void getAllReturnsUsersFromDao () {
            List<User> mockUsers = List.of(new User("alice", "hash-alice"), new User("bob", "hash-bob"));
            when(userDao.getUsers()).thenReturn(mockUsers);

            List<User> users = userController.getAll();

            assertEquals(2, users.size());
            assertEquals("alice", users.get(0).getUsername());
            assertEquals("bob", users.get(1).getUsername());
        }

        @Test
        void getReturnsOneUserFromDAO () {
            User mockUser = new User("alice", "hash-alice");
            when(userDao.getUserByUsername("alice")).thenReturn(mockUser);

            User user = userController.get("alice");

            assertEquals("alice", user.getUsername());
            assertEquals("hash-alice", user.getPassword());
        }

        @Test
        void createReturnsCreatedUserFromDAO () {
            User newUser = new User("charlie", "password");
            User createdUser = new User("charlie", "hashed-password");
            when(userDao.createUser(newUser)).thenReturn(createdUser);

            User user = userController.create(newUser);

            assertEquals("charlie", user.getUsername());
            assertEquals("hashed-password", user.getPassword());
        }

        @Test
        void updatePasswordSetsPasswordAndCallsDao () {
            User user = mock(User.class);
            when(userDao.getUserByUsername("Sam")).thenReturn(user);
            when(userDao.updatePassword(user)).thenReturn(user);

            User res = userController.updatePassword("new-password", "Sam");

            assertSame(user, res);
            verify(user).setPassword("new-password");
            verify(userDao).updatePassword(user);
        }

        @Test
        void updatePasswordThrowsNotFoundForMissingUser () {
            when(userDao.getUserByUsername("missing")).thenReturn(null);

            ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> {
                userController.updatePassword("new-password", "missing");
            });

            assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
        }

        @Test
        void addRoleCallsDaoAndConvertsRoleToUpperCase () {
            List<String> roles = List.of("ADMIN", "user");
            when(userDao.addRole("alice", "ADMIN")).thenReturn(roles);

            List<String> res = userController.addRole("alice", "admin");

            assertEquals(roles, res);
            verify(userDao).addRole("alice", "ADMIN");
        }

        @Test
        void deleteRoleThrowsNotFoundWhenNoRowsAreAffected () {
            when(userDao.deleteRole("alice", "admin")).thenReturn(0);

            ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> {
                userController.deleteRole("alice", "admin");
            });

            assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
        }



}
