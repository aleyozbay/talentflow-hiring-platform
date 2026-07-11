package com.smartict.hr.app.security.service;

import static org.junit.jupiter.api.Assertions.*;

import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.app.security.repository.UserRepository;
import com.smartict.hr.common.constant.enums.EnumRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserService userService;

    @BeforeEach
    void setUp() {
    }

    @Test
    void testRegister_shouldEncodePasswordAndSaveUser() {
        String username = "testuser";
        String rawPassword = "password";
        String encodedPassword = "encodedPassword";
        String role = "ROLE_ADAY";

        when(passwordEncoder.encode(rawPassword)).thenReturn(encodedPassword);

        User savedUser = userService.register(username, rawPassword, role);

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository, times(1)).save(userCaptor.capture());

        User capturedUser = userCaptor.getValue();
        assertEquals(username, capturedUser.getUsername());
        assertEquals(encodedPassword, capturedUser.getPassword());
        assertEquals(EnumRole.ROLE_ADAY, capturedUser.getRole());

        assertEquals(username, savedUser.getUsername());
        assertEquals(encodedPassword, savedUser.getPassword());
        assertEquals(EnumRole.ROLE_ADAY, savedUser.getRole());
    }

    @Test
    void testCreateUsername_shouldReturnUniqueUsername() {
        String firstName = "Mehmet";
        String lastName = "Yilmaz";

        when(userRepository.findByUsername(anyString())).thenReturn(Optional.empty());

        String username = userService.createUsername(firstName, lastName);

        assertNotNull(username);
        assertTrue(username.startsWith("mehmet.yilmaz"));
    }

    @Test
    void testGenerateUniqueUsername_shouldGenerateUsernameWithNumber() {
        String firstName = "Ayse";
        String lastName = "Demir";

        String username = userService.generateUniqueUsername(firstName, lastName);

        assertNotNull(username);
        assertTrue(username.startsWith("ayse.demir"));
        assertTrue(username.length() > "ayse.demir".length());
    }

    @Test
    void testGenerateRandomPassword_shouldReturnPasswordWithCorrectLength() {
        int length = 12;
        String password = userService.generateRandomPassword(length);

        assertNotNull(password);
        assertEquals(length, password.length());
    }

    @Test
    void testHashPassword_shouldReturnEncodedPassword() {
        String rawPassword = "myPassword";
        String encodedPassword = "encodedMyPassword";

        when(passwordEncoder.encode(rawPassword)).thenReturn(encodedPassword);

        String result = userService.hashPassword(rawPassword);

        assertEquals(encodedPassword, result);
    }

    @Test
    void testFindById_shouldReturnUserOptional() {
        Long id = 1L;
        User user = new User();
        user.setUsername("testuser");

        when(userRepository.findById(id)).thenReturn(Optional.of(user));

        Optional<User> result = userService.findById(id);

        assertTrue(result.isPresent());
        assertEquals("testuser", result.get().getUsername());
    }
}