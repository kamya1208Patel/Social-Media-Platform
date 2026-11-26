package com.loopline.repository;

import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;
import com.loopline.model.User;

public interface UserRepository extends MongoRepository<User, String> {
    List<User> findTop30ByNameContainingIgnoreCaseOrHandleContainingIgnoreCaseOrderByName(String name, String handle);
    List<User> findTop12ByHandleNotOrderByName(String handle);
}
