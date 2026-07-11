package com.smartict.hr.app.candidate.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.junit.jupiter.SpringExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class MailServiceTest {

    @Mock
    private JavaMailSender mailSender;

    @InjectMocks
    private MailService mailService;

    @Test
    void testSendCredentials() {
        String toEmail = "mehmety@gmail.com";
        String username = "mehmet.yilmaz";
        String password = "secret123";

        // when
        mailService.sendCredentials(toEmail, username, password);

        // then
        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender, times(1)).send(captor.capture());

        SimpleMailMessage sentMessage = captor.getValue();

        assertEquals(toEmail, sentMessage.getTo()[0]);
        assertEquals("Hesap Bilgileriniz", sentMessage.getSubject());
        assertTrue(sentMessage.getText().contains(username));
        assertTrue(sentMessage.getText().contains(password));
    }
}