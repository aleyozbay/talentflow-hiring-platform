package com.smartict.hr.app.candidate.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class MailService {
    @Autowired
    private JavaMailSender mailSender;

    //Kullanıcı bilgilerini mail atmak için kullanılır
    public void sendCredentials(String toEmail, String username, String password) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("");
        message.setTo(toEmail);
        message.setSubject("Hesap Bilgileriniz");
        message.setText("Merhaba, kullanıcı adınız: " + username + "\nŞifreniz: " + password);
        mailSender.send(message);
    }
}