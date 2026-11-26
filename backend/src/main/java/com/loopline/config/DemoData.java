package com.loopline.config;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Component;
import com.loopline.model.Comment;
import com.loopline.model.Post;
import com.loopline.model.User;
import com.loopline.repository.CommentRepository;
import com.loopline.repository.PostRepository;
import com.loopline.repository.UserRepository;

@Component
@ConditionalOnProperty(name = "loopline.demo-enabled", havingValue = "true")
public class DemoData implements ApplicationRunner {
    private final UserRepository users;
    private final PostRepository posts;
    private final CommentRepository comments;

    public DemoData(UserRepository users, PostRepository posts, CommentRepository comments) {
        this.users = users;
        this.posts = posts;
        this.comments = comments;
    }

    @Override
    public void run(ApplicationArguments args) {
        person("loopline_demo", "Kamya Patel", "Finding little things worth sharing.");
        person("aaravmehta", "Aarav Mehta", "Weekend hikes and early mornings.");
        person("meerashah", "Meera Shah", "A little bit of everything.");
        person("rohandas", "Rohan Das", "Always planning the next road trip.");
        person("ishaverma", "Isha Verma", "Books, coffee and good company.");

        Instant now = Instant.now();
        insert(() -> posts.insert(new Post("demo-hills", "aaravmehta", "A quiet morning in the hills.",
            "/images/hills.png",
            now.minus(2, ChronoUnit.HOURS))));
        insert(() -> posts.insert(new Post("demo-coffee", "ishaverma",
            "Found a sunny corner to finish my book. What are you reading lately?", "", now.minus(6, ChronoUnit.HOURS))));
        insert(() -> comments.insert(new Comment("demo-comment", "demo-hills", "meerashah",
            "That view is beautiful!", now.minus(1, ChronoUnit.HOURS))));
    }

    private void person(String handle, String name, String bio) {
        insert(() -> users.insert(new User(handle, name, bio, "", null)));
    }

    private void insert(Runnable operation) {
        try {
            operation.run();
        } catch (DuplicateKeyException ignored) {
            // Keep changes made by people using the demo between restarts.
        }
    }
}
