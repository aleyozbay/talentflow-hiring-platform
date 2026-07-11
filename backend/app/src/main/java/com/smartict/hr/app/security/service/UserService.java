package com.smartict.hr.app.security.service;

import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.app.security.repository.UserRepository;
import com.smartict.hr.common.constant.enums.EnumRole;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.Optional;
import java.util.Random;

@Service("user")
public class UserService {

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;

    public UserService(PasswordEncoder passwordEncoder, UserRepository userRepository) {
        this.passwordEncoder = passwordEncoder;
        this.userRepository = userRepository;
    }

    //Kullanıcı kayıt metodu
    public User register(String username, String password, String role) {
        User user = new User();
        user.setUsername(username);
        user.setPassword(this.passwordEncoder.encode(password));
        user.setRole(EnumRole.valueOf(role));
        this.userRepository.save(user);
        return user;
    }

    //Kullanıcı ad ve soyad'ını kullanarak bir username oluşturur (ad+soyad, lowercase)
    public String createUsername(String firstName, String lastName) {
        String username = generateUniqueUsername(firstName, lastName);
        while (userRepository.findByUsername(username).isPresent()) {
            username = generateUniqueUsername(firstName, lastName);
        }
        return username;
    }

    //Kullanıcı ad ve soyad'ını kullanarak bir username oluşturur, sonuna sayı ekler (tekrarlanan kullanıcı olmaması için)
    public String generateUniqueUsername(String firstName, String lastName) {
        String base = (firstName + "." + lastName).toLowerCase().replaceAll("\\s+", "");

        int randomNumber = new Random().nextInt(9000) + 1000; // 1000-9999

        return base + randomNumber;
    }

    //Kullanıcıya rastgele bir parola oluşturur
    public String generateRandomPassword(int length) {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder();

        for (int i = 0; i < length; i++) {
            int index = random.nextInt(chars.length());
            sb.append(chars.charAt(index));
        }
        return sb.toString();
    }

    //Şifreyi hash'lemek için kullanılı r
    public String hashPassword(String password) {
        return passwordEncoder.encode(password);
    }

    //Verilen ID ile kullanıcı bulmayı sağlar -optional
    public Optional<User>findById(Long id) {
        return userRepository.findById(id);
    }
}
