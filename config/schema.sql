
create table files (
    id integer primary key autoincrement,
    name text not null,
    type text not null,
    hash text not null unique,
    creationTime integer,
    updateTime integer
);
create table tags (
    id integer primary key autoincrement,
    name text not null,
    type_id integer,
    unique(name, type_id),
    foreign key (type_id) references tag_types(id) on delete set null
);
create table tag_types (
    id integer primary key autoincrement,
    name text not null unique,
    color text not null,
    sort_order number not null
);
create table file2tag (
    file_id integer not null,
    tag_id integer not null,
    primary key (file_id, tag_id),
    foreign key (file_id) references files(id) on delete cascade,
    foreign key (tag_id) references tags(id) on delete cascade
) without rowid;
create index idx_file2tag_tag ON file2tag(tag_id);
