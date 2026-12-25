# Recall, a small Java backend you can take apart

Each card has a number, a prompt and a level. A correct answer increases the level until it reaches five. A miss resets it to zero. The database must save the changed level and the review log together. Folio uses this separate practice project for the Java lessons. The notebook's own sync API runs on Cloudflare.

## 1. Start with no framework

Use JDK 25. Start with `java Launch.java red "dark blue"`. Run `java Compact.java red "dark blue"` to compare the entry points. Both should print two arguments. For coding interviews run `java Algorithms.java` to exercise 40 Java solutions. Read the numbered prompts, cover the method bodies and implement one at a time. Open a terminal in this directory and run these commands.

```sh
java -version
javac -version
java FirstCard.java
```

Predict the levels before scrolling. The answers are true, true and false. Starting at zero produces 1, 2 and 0. Now change the final answer, run again, and explain why the original card still has level zero. The method creates a new record each time.

## 2. Follow the same rule into Spring Boot

Use Maven 3.9 or newer. From this directory run each command separately.

```sh
mvn -Dtest=CardTest test
mvn test
mvn spring-boot:run
```

The first command exercises the rule. The second also starts a test application and checks HTTP behavior and database rollback. The third starts a server on your own computer. Keep that terminal open. You can also run the packaged app with `java -jar target/recall-1.0.0.jar` after `mvn verify`.

## 3. Send one request at a time

In another PowerShell window, create a card and remember its ID.

```powershell
$base = 'http://127.0.0.1:8080/cards'
$card = Invoke-RestMethod -Method Post -Uri $base -ContentType 'application/json' -Body '{"prompt":"What is a Spring bean?"}'
$card
Invoke-RestMethod -Method Post -Uri "$base/$($card.id)/reviews" -ContentType 'application/json' -Body '{"remembered":true}'
Invoke-RestMethod -Uri "$base/$($card.id)"
```

The first response has level 0. The review and the final read should show level 1. Switch true to false in the second request. Predict the final level and verify it. To see a validation failure, send a prompt containing only spaces. To see the difference between a bad ID and an absent card, compare GET /cards/abc with GET /cards/999999.

## 4. Walk through the code

1. [Card](src/main/java/learn/Card.java) owns the decision. There are no framework imports.
2. [CardsApi](src/main/java/learn/CardsApi.java) turns JSON into Java inputs and translates a missing card into a 404.
3. [Reviews](src/main/java/learn/Reviews.java) asks for a storage helper through its constructor. The transaction wraps the two writes.
4. [JdbcCards](src/main/java/learn/JdbcCards.java) locks the requested row, updates its level and records the attempt. Look at [the schema](src/main/resources/schema.sql) for the two tables.
5. [ApiTest](src/test/java/learn/ApiTest.java) forces the second write to fail and reads the card again. Remove the transaction annotation temporarily, run the test and explain the failure. Restore it before moving on.

## 5. Your first independent change

Add GET /cards/due for cards at level zero. Write a test where a new card appears, a hit removes it and a miss brings it back. Decide what to return when there are no due cards. Keep the endpoint read-only. Once it works, draw the route from the controller to the query on a blank page.

This is a local teaching app without user accounts. It listens on loopback and uses H2 in memory. Stop it with Ctrl+C. Every restart starts fresh. Do not expose it to the public internet.
