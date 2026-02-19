package org.example.mymoney.auth;

import lombok.RequiredArgsConstructor;
import org.example.mymoney.auth.dto.AuthResponse;
import org.example.mymoney.auth.dto.LoginRequest;
import org.example.mymoney.auth.dto.RegisterRequest;
import org.example.mymoney.security.JwtUtils;
import org.example.mymoney.user.User;
import org.example.mymoney.user.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import static org.springframework.http.HttpStatus.CONFLICT;
import static org.springframework.http.HttpStatus.UNAUTHORIZED;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ResponseStatusException(CONFLICT, "Пользователь уже существует");
        }

        User user = User.builder()
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .build();
        userRepository.save(user);

        return new AuthResponse(jwtUtils.generateToken(user.getEmail()));
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );
        return userRepository.findByEmail(normalizedEmail)
                .map(User::getEmail)
                .map(jwtUtils::generateToken)
                .map(AuthResponse::new)
                .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "Неверные учетные данные"));
    }
}

