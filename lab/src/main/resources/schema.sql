create sequence card_ids start with 1;
create table cards (
  id bigint primary key,
  prompt varchar(160) not null,
  level integer not null check (level between 0 and 5)
);
create table reviews (
  id bigint generated always as identity primary key,
  card_id bigint not null references cards(id),
  remembered boolean not null
);
create index by_card on reviews(card_id);
