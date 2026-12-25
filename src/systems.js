export const systems = {
  "x0": {
    "title": "From a URL to a response",
    "link": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works",
    "why": "Typing a web address starts several jobs. The client needs to locate the host, reach a listening service, establish a secure connection for HTTPS and send an HTTP request. A cache or reused connection can skip work.",
    "code": "https://cards.example.org:443/decks/7?page=2\nhost  = cards.example.org\nport  = 443\npath  = /decks/7\nquery = page=2",
    "trace": "Resolve host|Connect securely|Request page 2",
    "question": "Where would you look if a request never appeared in the controller logs?",
    "answer": "Check the browser network timing, name resolution, network reachability, TLS handshake and proxy logs. If a gateway responded, the call may have reached the edge without reaching the Java process. Reuse one request identifier across layers."
  },
  "x1": {
    "title": "DNS and stale addresses",
    "link": "https://www.rfc-editor.org/rfc/rfc1035.html",
    "why": "DNS resolves a host name to one or more addresses. Caches can continue returning a previous address until the record expires. An address change may therefore reach clients at different times.",
    "code": "cards.example.org.  300  IN  A  192.0.2.10\ncards.example.org.  300  IN  AAAA  2001:db8::10",
    "trace": "Cache miss|Resolver obtains answer|Cache for 300 s",
    "question": "Why might only some users reach the old IP after a migration?",
    "answer": "Resolvers may still hold earlier answers until the cached TTL expires. A records carry IPv4 addresses, AAAA records carry IPv6, and CNAME points to another name. Lowering a TTL during the cutover cannot recall an older cached answer."
  },
  "x2": {
    "title": "TCP, UDP and message boundaries",
    "link": "https://www.rfc-editor.org/rfc/rfc9293.html",
    "why": "TCP gives an ordered stream of bytes within one connection. One write can be split across reads, and multiple writes can arrive in one read. A protocol needs a way to tell where a message ends.",
    "code": "send(\"ABC\")\nsend(\"DEF\")\n// A valid sequence of TCP reads\nread() => \"AB\"\nread() => \"CDEF\"",
    "trace": "SYN sent|SYN + ACK|ACK establishes TCP",
    "question": "Why might a protocol choose UDP?",
    "answer": "UDP carries datagrams without built-in delivery or ordering guarantees. A time-sensitive stream might prefer fresh updates over retransmitting old ones. QUIC adds reliability and congestion control above UDP. With TCP, use a delimiter or length prefix to parse messages."
  },
  "x3": {
    "title": "TLS and HTTPS boundaries",
    "link": "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Transport_Layer_Security",
    "why": "HTTPS carries HTTP over a protected connection. TLS provides confidentiality and integrity in transit. Certificate and host name validation help the client verify which server it reached.",
    "code": "Browser -- HTTPS --> edge proxy\nEdge proxy -- HTTPS --> application",
    "trace": "Negotiate TLS|Check server identity|Protected HTTP data",
    "question": "If TLS terminates at a reverse proxy, is the connection to the API protected?",
    "answer": "Only if that second hop also has suitable protection. The proxy can read the HTTP request after decryption. Certificate validation checks the expected hostname and trust chain. HTTPS alone does not decide which user may read a particular card."
  },
  "x4": {
    "title": "HTTP/1.1, HTTP/2 and HTTP/3",
    "link": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Evolution_of_HTTP",
    "why": "Multiplexing allows several requests to share one connection while their response data arrives interleaved. This matters when a browser requests independent resources at the same time.",
    "code": "",
    "trace": "",
    "question": "Why can packet loss still stall HTTP/2?",
    "answer": "HTTP/2 multiplexes streams over an ordered TCP byte stream, so lost bytes can hold up later bytes from unrelated streams. HTTP/3 uses QUIC with separate ordered streams, reducing this cross-stream blocking. Shared congestion can still slow all traffic.",
    "table": [
      [
        "Version",
        "Transport",
        "Request handling"
      ],
      [
        "HTTP/1.1",
        "TCP",
        "Reuse persistent connections. Pipelined responses remain ordered."
      ],
      [
        "HTTP/2",
        "TCP",
        "Multiplex many streams as interleaved frames."
      ],
      [
        "HTTP/3",
        "QUIC over UDP",
        "Streams have independent delivery ordering."
      ]
    ]
  },
  "x5": {
    "title": "Browser caching and ETags",
    "link": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-None-Match",
    "why": "A phone already has page version 12. Before downloading the same page again it can ask whether that representation changed.",
    "code": "GET /notes/7\nIf-None-Match: \"v12\"\n\nHTTP/1.1 304 Not Modified\nETag: \"v12\"",
    "trace": "Keep local body|Send validator|Reuse body on 304",
    "question": "How do no-cache and no-store differ?",
    "answer": "No-cache permits storage but requires validation before reuse. No-store instructs caches not to retain the response. For sensitive personalized data choose an explicit policy. If-Match with a strong validator on an edit can prevent overwriting a newer version, typically returning 412 on mismatch."
  },
  "x6": {
    "title": "Polling, server-sent events and WebSockets",
    "link": "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events",
    "why": "A student wants a notification when an export finishes. A shared whiteboard also needs continuous edits flowing in both directions. Choose a transport for the direction and frequency of updates.",
    "code": "GET /exports/7/events\nContent-Type: text/event-stream\n\nid: 42\nevent: finished\ndata: {\"exportId\":7}\n\n",
    "trace": "Open event stream|Server sends 42|Client updates view",
    "question": "When is a WebSocket unnecessary?",
    "answer": "Occasional updates can use polling. Server-sent events provide a long-lived server-to-client stream over HTTP. WebSockets support two-way messages. Any choice still needs authentication, reconnection and a way to recover missed updates."
  },
  "x7": {
    "title": "Keys, constraints and data integrity",
    "link": "https://www.postgresql.org/docs/current/ddl-constraints.html",
    "why": "Two servers may both decide a deck name is available. A database constraint can enforce uniqueness even when application checks race.",
    "code": "create table decks (\n  id bigint primary key,\n  owner_id bigint not null references users(id),\n  name text not null,\n  unique (owner_id, name)\n);",
    "trace": "Two inserts race|Unique key arbitrates|One succeeds",
    "question": "Why use a composite unique constraint when there is already an ID?",
    "answer": "The primary key identifies the row. The composite constraint expresses a business rule about duplicate names for the same owner. A foreign key requires a valid referenced user. A CHECK enforces a row-level predicate. Decide how nulls and case affect uniqueness."
  },
  "x8": {
    "title": "Normalization from 1NF through 3NF",
    "link": "https://learn.microsoft.com/en-us/office/troubleshoot/access/database-normalization-description",
    "why": "A spreadsheet repeats a learner’s email and a deck’s name on every membership row. One typo produces several versions of the same fact. Split the facts by what determines them.",
    "code": "Users(user_id, email)\nDecks(deck_id, name, owner_id)\nMembership(user_id, deck_id, joined_at)\n-- Membership key = (user_id, deck_id)",
    "trace": "Repeated fields|Separate facts|Join by key",
    "question": "How would you explain the first three normal forms?",
    "answer": "For an interview example, 1NF removes repeating groups and keeps one value per field. In 2NF every non-key fact depends on the whole candidate key. In 3NF avoid non-key facts depending transitively on a key through another non-key attribute. Materialize repeated data only when the read benefit justifies maintenance."
  },
  "x9": {
    "title": "Join cardinality and accidental multiplication",
    "link": "https://www.postgresql.org/docs/current/tutorial-join.html",
    "why": "One card has three tags and four reviews. Joining both independent child tables to the card can produce twelve rows. Counting joined rows will inflate the attempt count.",
    "code": "with counts as (\n  select card_id, count(*) as attempts\n  from reviews group by card_id\n)\nselect c.id, coalesce(r.attempts, 0)\nfrom cards c left join counts r on r.card_id=c.id;",
    "trace": "3 tags × 4 reviews|12 joined rows|Aggregate first",
    "question": "How would you preserve cards with no reviews and avoid double counting?",
    "answer": "Group the review rows to one result per card before joining. LEFT JOIN keeps cards without matches. COALESCE replaces a missing count with zero. Use EXISTS instead of joining when you only need to check if a matching tag exists."
  },
  "x10": {
    "title": "WHERE, GROUP BY and HAVING",
    "link": "https://www.postgresql.org/docs/current/tutorial-agg.html",
    "why": "Find cards missed at least twice this week. First discard successful attempts and older rows. Only then count the remaining attempts for each card.",
    "code": "select card_id, count(*) as misses\nfrom reviews\nwhere remembered = false and created_at >= :weekStart\ngroup by card_id\nhaving count(*) >= 2\norder by misses desc, card_id;",
    "trace": "Filter raw attempts|Group by card|Keep 2+ misses",
    "question": "What is wrong with putting count(*) >= 2 in WHERE?",
    "answer": "WHERE filters input rows before grouping. HAVING filters groups after aggregation. COUNT(*) counts rows, while COUNT(column) ignores null values. A stable secondary sort makes ties predictable."
  },
  "x11": {
    "title": "Window functions and top N per group",
    "link": "https://www.postgresql.org/docs/current/tutorial-window.html",
    "why": "The product asks for the latest two attempts for each card. Grouping would collapse each card to one result. A window annotates each attempt while keeping the individual rows.",
    "code": "with ranked as (\n  select r.*, row_number() over (\n    partition by card_id\n    order by created_at desc, id desc\n  ) as rn from reviews r\n)\nselect * from ranked where rn <= 2;",
    "trace": "Partition by card|Number newest first|Keep rows 1 and 2",
    "question": "How are ROW_NUMBER, RANK and DENSE_RANK different?",
    "answer": "ROW_NUMBER assigns a separate position to every row. With tied scores 90, 90, 80, RANK gives 1, 1, 3 and DENSE_RANK gives 1, 1, 2 when ordering by score alone. Add a unique tie breaker when exactly two rows must win."
  },
  "x12": {
    "title": "NULL, NOT IN and anti-joins",
    "link": "https://www.postgresql.org/docs/current/functions-subquery.html",
    "why": "A query for never-reviewed cards suddenly returns nothing after a nullable value enters the subquery. SQL comparisons with NULL can produce unknown, which WHERE does not retain.",
    "code": "select c.id from cards c\nwhere not exists (\n  select 1 from reviews r\n  where r.card_id = c.id\n);",
    "trace": "Check card 8|No matching review|Keep card 8",
    "question": "Why can 8 NOT IN (7, NULL) surprise you?",
    "answer": "The comparison against 7 succeeds for inequality, but inequality against NULL is unknown. The combined result remains unknown. NOT EXISTS checks for the absence of a matching row and avoids this trap for the non-null card ID."
  },
  "x13": {
    "title": "Composite B-tree indexes",
    "link": "https://www.postgresql.org/docs/current/indexes-multicolumn.html",
    "why": "An index on (owner_id, due_at, id) orders entries by owner, then by due time and finally by ID. Filtering for one owner lets the database read that range in the requested order. Maintaining the index adds write work.",
    "code": "create index due_cards on cards(owner_id, due_at, id);\n\nselect id, due_at from cards\nwhere owner_id = :owner and due_at <= :now\norder by due_at, id limit 20;",
    "trace": "Locate owner range|Read due dates|Stop after 20",
    "question": "Would this index also be ideal for all owners ordered by due date?",
    "answer": "Usually no. The leading owner partitions the sort order. Equality on leading columns followed by a range often works well. Some planners can use skip scans in suitable cases. Check the actual plan and consider write overhead before adding another index.",
    "detail": "The equality condition locates one owner. The date condition restricts the range, and the ID breaks ties. Sorting by id alone across many due dates would require a different access pattern."
  },
  "x14": {
    "title": "EXPLAIN ANALYZE and slow SQL",
    "link": "https://www.postgresql.org/docs/current/using-explain.html",
    "why": "A slow query can be expensive because it scans too much, sorts too much, or repeats a small lookup thousands of times. Read the plan from the leaf nodes up.",
    "code": "explain (analyze, buffers)\nselect id from cards\nwhere owner_id = 42\norder by due_at, id limit 20;",
    "trace": "Estimate 10 rows|Actually read 80,000|Check plan and stats",
    "question": "Is a sequential scan always a problem?",
    "answer": "No. A small table or an unselective filter can make scanning cheaper. Compare estimated rows with actual rows, account for loops and inspect buffers and sorts. ANALYZE runs the statement, so use a safe read or isolated test database.",
    "detail": "An accurate row estimate with slow reads suggests a different issue from a severe estimate error. Check buffer reads and sort spills. A sequential scan can be cheaper than many index lookups when a large fraction of the table qualifies."
  },
  "x15": {
    "title": "PostgreSQL and MySQL isolation defaults",
    "link": "https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html",
    "why": "Read a score twice in one transaction while a second connection commits an edit. The answer depends on the database, configured isolation and whether the reads lock rows.",
    "code": "-- Session A\nbegin;\nselect level from cards where id=7;\n-- Session B changes 2 to 3 and commits\nselect level from cards where id=7;\ncommit;",
    "trace": "A reads 2|B commits 3|A reads 3 or 2",
    "question": "Under the usual defaults, what will A read on the second ordinary SELECT?",
    "answer": "PostgreSQL defaults to Read Committed, so a new statement can see 3. MySQL InnoDB defaults to Repeatable Read, where an ordinary consistent read normally reuses the first read snapshot and sees 2. Locking reads and writes have different semantics. Check the actual session configuration."
  },
  "x16": {
    "title": "Deadlocks and transaction retries",
    "link": "https://www.postgresql.org/docs/current/explicit-locking.html",
    "why": "Two transfers lock the same accounts in different orders. Each holds one row while waiting for the row held by the other. Waiting longer cannot resolve this cycle.",
    "code": "A: lock account 7\nB: lock account 9\nA: wait for 9\nB: wait for 7",
    "trace": "A locks 7|B locks 9|Cycle detected",
    "question": "What do you do when the database aborts the transaction?",
    "answer": "Acquire related locks in a consistent order and keep transactions short. After an appropriate transient deadlock or serialization error, retry the whole transaction with bounded backoff. Reread state before deciding again. Protect external effects against duplication."
  },
  "x17": {
    "title": "Capacity estimates before architecture",
    "link": "https://sre.google/sre-book/service-level-objectives/",
    "why": "Start with a workload. Suppose 100,000 learners each open 20 cards a day. An average hides the evening rush. Size the first design with explicit assumptions and a testable peak.",
    "code": "100,000 × 20 = 2,000,000 reads/day\n2,000,000 / 86,400 ≈ 23 reads/s\nAssume 10× peak ≈ 230 reads/s\n230 × 2 KB ≈ 460 KB/s of payload",
    "trace": "2M daily reads|23 average QPS|230 assumed peak",
    "question": "Can this arithmetic tell you how many servers to deploy?",
    "answer": "Only after you measure sustainable throughput at your latency target. Account for writes, connection limits, retries, payload overhead, growth and spare capacity during failure. With 230 requests per second and 0.2 seconds average service time in a stable system, roughly 46 requests are in flight on average."
  },
  "x18": {
    "title": "Scaling and load balancing",
    "link": "https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/load-balancing-overview",
    "why": "One process is overloaded. You could give it more CPU and memory or run several copies behind a load balancer. Adding copies only helps if they can share the work safely.",
    "code": "Client → load balancer → API A or API B\nBoth APIs → shared database\nSessions → shared store or suitable tokens",
    "trace": "Route to A|A becomes unhealthy|Route to B",
    "question": "Why does the second server sometimes add little capacity?",
    "answer": "Vertical scaling enlarges a node. Horizontal scaling adds nodes. A shared bottleneck such as one saturated database can dominate both. A layer 4 balancer routes connections. Layer 7 can use HTTP paths and headers. Local-only session state complicates failover."
  },
  "x19": {
    "title": "Replication and read-after-write consistency",
    "link": "https://www.postgresql.org/docs/current/warm-standby.html",
    "why": "A student edits a card on the primary. The next read reaches a replica that has not replayed the edit yet. The save succeeded but the old title briefly returns.",
    "code": "Primary version 13\nReplica version 12\nClient asks for at least version 13",
    "trace": "Write to primary|Replica lags|Read from primary",
    "question": "How can readers see their own updates without directing every request to the primary?",
    "answer": "Return a version with the write. Route dependent reads to a sufficiently caught-up replica or the primary. Eventual consistency can suit dashboards. Choose stronger guarantees for decisions needing current data. Replicas also copy mistakes, so keep independent backups."
  },
  "x20": {
    "title": "Partitioning, sharding and hot owners",
    "link": "https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding",
    "why": "A global card table can be divided by owner so most reads stay on one shard. A very large organization can still overload a single shard while others sit idle.",
    "code": "",
    "trace": "",
    "question": "How do sharding and replication differ?",
    "answer": "Sharding splits the rows across storage nodes. Replication copies data. Partitioning can also happen inside one database. Choose a key that spreads load and keeps common operations local. Moving shards, cross-shard joins and globally unique constraints add cost.",
    "table": [
      [
        "Strategy",
        "Strength",
        "Cost"
      ],
      [
        "Range partition",
        "Efficient range reads",
        "Recent ranges may become hot"
      ],
      [
        "Hash partition",
        "Spreads many distinct keys",
        "Range queries can span partitions"
      ],
      [
        "Tenant routing",
        "Keeps tenant operations local",
        "A large tenant can dominate one node"
      ],
      [
        "Replication",
        "Read capacity and redundancy",
        "Lag and coordination"
      ]
    ]
  },
  "x21": {
    "title": "CAP during a network partition",
    "link": "https://www.ibm.com/think/topics/cap-theorem",
    "why": "Two regions stop communicating. Both receive a request for the last seat. Each region sees one available. Selling independently risks confirming the same seat twice.",
    "code": "Region A sees seats = 1\nRegion B sees seats = 1\nNetwork link fails",
    "trace": "Regions split|Both receive orders|Reject or reconcile",
    "question": "What trade-off does CAP actually describe?",
    "answer": "During a partition you cannot guarantee both a single up-to-date ordering of all operations and a response for every request to a non-failing node. Coordination can reject or delay operations. Independent writes can diverge. CAP consistency means linearizability, which is distinct from the C in ACID."
  },
  "x22": {
    "title": "Cache-aside, stampedes and eviction",
    "link": "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside",
    "why": "A popular deck is read by 500 students. Its cached value expires just before a class. If every caller refills independently, the database receives 500 identical reads.",
    "code": "key = \"deck:7:summary\"\nhit  → return cached summary\nmiss → load from DB → cache with TTL",
    "trace": "Hot key expires|Coalesce misses|One refill",
    "question": "How do you avoid a cache stampede?",
    "answer": "Combine concurrent loads for the same key. Spread expiration times with jitter and serve limited stale data only where acceptable. TTL controls freshness. Eviction can remove entries earlier under memory pressure. A cache should be rebuildable from durable data."
  },
  "x23": {
    "title": "Rate limiting with a token bucket",
    "link": "https://redis.io/learn/howtos/ratelimiting",
    "why": "A token bucket limits the long-term request rate while permitting brief bursts. Each accepted request consumes one token. The count increases with elapsed time up to a fixed maximum.",
    "code": "capacity = 10\nrefill = 2 tokens/second\n12 simultaneous requests → 10 allowed\nafter 1 second → 2 new tokens",
    "trace": "Bucket full|Burst drains 10|Refill 2 per second",
    "question": "What breaks if every API instance owns a separate bucket?",
    "answer": "Traffic distributed across replicas can exceed the intended global quota. An atomic shared update can coordinate a precise limit. Local limits may be appropriate for protecting individual instances. Choose a key such as a user and operation. Return 429 with suitable retry guidance."
  },
  "x24": {
    "title": "Queues, backpressure and drain time",
    "link": "https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling",
    "why": "One hundred PDF exports arrive every second, while workers finish only 60. The queue lets the API respond quickly but cannot create processing capacity.",
    "code": "arrivals = 100/s\ncompletions = 60/s\nbacklog after 30s = (100 - 60) × 30 = 1,200\nif arrivals stop, drain time = 1,200 / 60 = 20s",
    "trace": "Accept job|Queue backlog grows|Workers drain jobs",
    "question": "Which signal should drive worker scaling?",
    "answer": "Watch queue depth, oldest-job age, processing time and downstream capacity. Add workers only when the dependency can take the load. Bound admission and apply backpressure before the queue grows beyond the latency target."
  },
  "x25": {
    "title": "At-least-once delivery and deduplication",
    "link": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html",
    "why": "A worker commits an award, then crashes before acknowledging its message. The broker can deliver it again. The learner should receive the award once.",
    "code": "begin;\ninsert into handled_events(event_id) values (:id)\non conflict do nothing returning event_id;\n-- Apply the award only if a row was inserted.\ncommit;\n-- Then acknowledge the message.",
    "trace": "Commit award|Acknowledgment lost|Skip duplicate",
    "question": "Why must the deduplication record and business update share a transaction?",
    "answer": "If the marker commits first, a failure can suppress the real update. If the award commits first, a retry can duplicate it. A unique event ID with one local transaction coordinates both. External effects need their own idempotency arrangement.",
    "detail": "The deduplication key and the business update must commit atomically. Saving the key first in a separate transaction risks marking an event handled before applying its effect."
  },
  "x26": {
    "title": "Kafka partitions, offsets and consumer groups",
    "link": "https://kafka.apache.org/documentation/",
    "why": "Every card update has an order. Partitioning events by card ID can preserve order for that card while allowing unrelated cards to be processed in parallel.",
    "code": "Partition 0: card 7 saved → card 7 reviewed\nPartition 1: card 9 saved\nGroup analytics: worker A and B\nGroup search: worker C",
    "trace": "Choose partition|Read in order|Commit progress",
    "question": "Can four consumers in the same ordinary group speed up a topic with two partitions?",
    "answer": "With standard partition assignment only two can actively own partitions at once. Separate groups can independently read the same events. Ordering is per partition. The committed offset records progress. Committing before work can lose processing, while committing after work can allow duplicates."
  },
  "x27": {
    "title": "Poison messages and dead-letter queues",
    "link": "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html",
    "why": "A malformed export request fails every time. Repeated immediate retries consume workers and can delay legitimate jobs. Give persistent failures a separate place for diagnosis.",
    "code": "Attempt 1 → transient error?\nAttempt 2 → same payload error\nAfter configured limit → dead-letter queue",
    "trace": "Receive job|Repeated failure|Inspect separately",
    "question": "Should every dead-letter message be replayed immediately?",
    "answer": "No. Classify the failure, correct the cause, preserve useful evidence and redrive safely with deduplication. Configure a visibility timeout suited to processing time. A prematurely visible job may be processed twice. Moving messages aside can affect strict ordering."
  },
  "x28": {
    "title": "Retries with backoff and jitter",
    "link": "https://docs.aws.amazon.com/wellarchitected/latest/framework/rel05-bp03.html",
    "why": "A service fails for one second. If every client retries at exactly the same moment the next burst can knock it down again. Randomized delays spread the load.",
    "code": "delay ceiling = min(cap, base × 2^attempt)\ndelay = random(0, ceiling)\nstop when the remaining deadline is too short",
    "trace": "Transient failure|Randomized delay|Retry within budget",
    "question": "What must be true before retrying a timed-out write?",
    "answer": "The request must be safe to repeat or carry a stable deduplication key. A timeout does not establish that the original operation failed. Check retryable status, remaining deadline, attempt limit and server retry hints. Give one layer responsibility for retries."
  },
  "x29": {
    "title": "SLIs, SLOs and error budgets",
    "link": "https://sre.google/sre-book/service-level-objectives/",
    "why": "A team promises that at least 99.9% of eligible card reads will succeed in 30 days. Define precisely what counts as a successful request before building the dashboard.",
    "code": "Eligible reads = 1,000,000\nTarget = 99.9%\nAllowed bad reads = 1,000\nObserved bad reads = 750\nRemaining budget = 250",
    "trace": "Measure requests|Compare to target|250 errors left",
    "question": "How do SLI, SLO and SLA differ?",
    "answer": "The SLI is the measured indicator. The SLO is the target over a chosen window. The SLA is an agreement that may include consequences for missing a commitment. An error budget is the failure allowance implied by an SLO. A request-based target cannot be directly converted into downtime without traffic assumptions."
  },
  "x30": {
    "title": "Trace a slow request across services",
    "link": "https://opentelemetry.io/docs/concepts/context-propagation/",
    "why": "An API takes 800 ms, but its own calculations use 40 ms. Trace context lets separate services attach their work to one request. A span represents a timed operation inside the trace.",
    "code": "GET /cards                 800 ms\n  lookup permissions       120 ms\n  read cards               600 ms\n  render response           40 ms",
    "trace": "Extract trace context|Create child span|Propagate downstream",
    "question": "Can I add up every child span to obtain request latency?",
    "answer": "Only when the work is sequential and you account for gaps. Parallel spans overlap. Look at the critical path, waiting time and missing instrumentation. Correlate spans with logs using trace IDs. Keep high-cardinality request IDs out of metric labels."
  },
  "x31": {
    "title": "Docker images, containers and ports",
    "link": "https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/",
    "why": "An image contains the application and runtime files. A container is a running instance with an isolated writable layer. Inside the container, localhost points to that container’s own network namespace in the usual setup.",
    "code": "docker build -t cards:1 .\ndocker run --rm -p 127.0.0.1:9090:8080 cards:1\n# Host port 9090 forwards to container 8080",
    "trace": "Build image|Start process|Map host port",
    "question": "Why can a running application still be unreachable from the host?",
    "answer": "Check port mapping, the internal listener address and readiness. A process bound only to container loopback may be unreachable through the published port. EXPOSE documents a port without publishing it. Keep persistent database files on appropriate durable storage."
  },
  "x32": {
    "title": "Docker build stages and release safety",
    "link": "https://docs.docker.com/build/building/multi-stage/",
    "why": "Compiling the service needs a JDK and Maven. Running it may need only a Java runtime and the packaged jar. Separate stages keep build tools out of the final image.",
    "code": "FROM maven:3-eclipse-temurin-25 AS build\nWORKDIR /src\nCOPY . .\nRUN mvn -B verify\nFROM eclipse-temurin:25-jre\nCOPY --from=build /src/target/recall-1.0.0.jar /app.jar\nUSER 10001\nENTRYPOINT [\"java\",\"-jar\",\"/app.jar\"]",
    "trace": "Build and test|Copy artifact|Run as non-root",
    "question": "What would you improve before deploying this illustrative image?",
    "answer": "Pin trusted image versions or digests, exclude private and unnecessary files from the build context, cache dependencies, inject runtime settings externally and verify file permissions. Promote the same tested image across environments. Configure the listener for the chosen networking setup."
  },
  "x33": {
    "title": "Designing a review service",
    "link": "https://github.com/donnemartin/system-design-primer",
    "why": "Start with one promise. A learner can submit an answer from a phone, retry after losing the connection and see the correct level on a laptop. Make that promise testable before choosing infrastructure.",
    "code": "POST /cards/7/reviews\n{\"attemptId\":\"a7\",\"remembered\":true}\n\nUnique key: (owner_id, attempt_id)\nTransaction: insert attempt + update level\nRead: GET /cards/7",
    "trace": "Submit attempt|Commit once|Read new level",
    "question": "Where consistency matters",
    "answer": "Check ownership, deduplicate attempt IDs and protect concurrent changes. Return the recorded result on an identical retry. Reject conflicting data under the same ID. Use a consistent read for the immediate response. Delaying a notification is acceptable. Delaying the durable review record risks acknowledging a result that can disappear."
  }
}
