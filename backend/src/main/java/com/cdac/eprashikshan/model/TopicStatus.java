package com.cdac.eprashikshan.model;

public enum TopicStatus {
    NEW,        // Created, no quiz yet
    PENDING,    // Teacher clicked generate, waiting in queue
    LIVE        // Quiz generated, running on auto-pilot
}