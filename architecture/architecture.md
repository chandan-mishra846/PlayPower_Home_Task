# Production-Scale Airbnb Architecture with Apache Kafka

This architecture fulfills the requirement for a production-scale vacation-rental marketplace, illustrating the scaling strategy for frontend, backend, storage, and search. Apache Kafka is introduced as the central event streaming platform to decouple services and handle asynchronous tasks like search indexing and notifications.

## Architecture Diagram

```mermaid
graph TD
    %% Client and Edge Layer
    Client[Web / Mobile App] --> CDN[CDN / Edge Network]
    CDN --> API_GW[API Gateway & Load Balancer]
    
    %% Microservices Layer (Backend)
    API_GW --> UserSvc[User Service]
    API_GW --> ListingSvc[Listing Service]
    API_GW --> BookingSvc[Booking Service]
    API_GW --> SearchSvc[Search Service]
    
    %% Caching
    ListingSvc -.-> Redis[(Redis Cache)]
    SearchSvc -.-> Redis
    
    %% Core Databases (Storage)
    UserSvc --> DB_User[(PostgreSQL - Users)]
    ListingSvc --> DB_Listing[(MongoDB - Listings)]
    BookingSvc --> DB_Booking[(PostgreSQL - Bookings)]
    SearchSvc --> ES[(Elasticsearch)]
    
    %% Event Driven Backbone (Kafka)
    ListingSvc -->|Listing Created/Updated| Kafka{Apache Kafka Event Bus}
    BookingSvc -->|Booking Confirmed| Kafka
    UserSvc -->|User Registered| Kafka
    
    %% Asynchronous Consumers
    Kafka -->|Consume Listing Events| SearchIndexer[Search Indexing Worker]
    SearchIndexer -->|Update Index| ES
    
    Kafka -->|Consume Booking Events| NotificationSvc[Notification Service]
    NotificationSvc -->|Send Email/SMS| UserInbox[User Inbox]
    
    Kafka -->|Data Streaming| DataLake[(Data Lake / Analytics)]