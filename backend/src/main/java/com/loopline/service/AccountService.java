package com.loopline.service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.loopline.dto.Api;
import com.loopline.model.User;
import com.loopline.repository.UserRepository;

@Service
public class AccountService {
    private final UserRepository users;
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder();
    private final String fallbackHash = passwords.encode("unused-local-password");

    public AccountService(UserRepository users) {
        this.users = users;
    }

    public String register(Api.Registration data) {
        String handle = normalize(data.handle());
        if (handle.equals("loopline_demo")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That username is reserved.");
        }
        if (data.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must fit within 72 UTF-8 bytes.");
        }
        try {
            users.insert(new User(handle, data.name().strip(), "", "", passwords.encode(data.password())));
        } catch (DuplicateKeyException exception) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That username is already taken.");
        }
        return handle;
    }

    public String login(Api.Login data) {
        String handle = normalize(data.handle());
        User user = users.findById(handle).orElse(null);
        String hash = user == null || user.passwordHash() == null ? fallbackHash : user.passwordHash();
        if (data.password().getBytes(StandardCharsets.UTF_8).length > 72
                || !passwords.matches(data.password(), hash) || user == null || user.passwordHash() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Incorrect username or password.");
        }
        return handle;
    }

    public static String normalize(String handle) {
        return handle.strip().toLowerCase(Locale.ROOT);
    }
}
