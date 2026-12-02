package org.example.models;

import org.junit.jupiter.api.Test;
import com.fasterxml.jackson.databind.ObjectMapper;

import static org.junit.jupiter.api.Assertions.*;

public class UserTest {

    @Test 
    void testConstructor() {
        User user = new User("admin", "password123");

        assertEquals("admin", user.getUsername());
        assertEquals("password123", user.getPassword());
    }

    @Test 
    void testGetters() {
        User user = new User("zohir", "secret123");
        assertEquals("zohir", user.getUsername());
        assertEquals("secret123", user.getPassword());
    }

    @Test 
    void testSetters() {
        User user = new User("admin", "password123");
        user.setUsername("David");
        user.setPassword("abc456");

        assertEquals("David", user.getUsername());
        assertEquals("abc456", user.getPassword());
    }

    @Test 
    void testSetUsername() {
        User user = new User("admin", "password123");
        user.setUsername("newAdmin");

        assertEquals("newAdmin", user.getUsername());
    }

    @Test
    void testSetPassword() {
        User user = new User("admin", "password123");
        user.setPassword("newPassword");

        assertEquals("newPassword", user.getPassword());
    }

    @Test
    void testPasswordIsNotSerializedToJson() throws Exception {
        User user = new User("admin", "password123");
        ObjectMapper objectMapper = new ObjectMapper();
        String json = objectMapper.writeValueAsString(user);

        assertTrue(json.contains("admin"));
        assertFalse(json.contains("password123"));
        assertFalse(json.contains("password"));

    }



}
