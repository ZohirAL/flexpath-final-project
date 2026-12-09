package org.example.controllers;
import org.example.controllers.ProfileController;

import org.example.daos.UserDao;
import org.example.models.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
public class ProfileControllerTest {

    @Mock
    private UserDao userDao;

    @InjectMocks
    private ProfileController profileController;

    private Principal principalFor(String username) {
        return () -> username;
    }

    @Test
    void getProfileReturnsCurrentUserProfile () {
       User user = mock(User.class);
       when(userDao.getUserByUsername("alice")).thenReturn(user);

       User res = profileController.getProfile(principalFor("alice"));

       assertSame(user, res);
       verify(userDao).getUserByUsername("alice");
    }

    @Test
    void changePasswordUpdatesCurrentUserPassword () {
        User user = mock(User.class);
        when(userDao.getUserByUsername("alice")).thenReturn(user);
        when(userDao.updatePassword(user)).thenReturn(user);

        User res = profileController.changePassword(principalFor("alice"), "new-password");

        assertSame(user, res);
        verify(userDao).getUserByUsername("alice");
        verify(user).setPassword("new-password");
        verify(userDao).updatePassword(user);
    };

}
