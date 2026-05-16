CREATE TABLE public."userMaster"
(
    uid integer NOT NULL GENERATED ALWAYS AS IDENTITY ( INCREMENT 1 START 1 MINVALUE 1 ),
    "userName" text NOT NULL,
    "phoneNo" bigint,
    email text,
    password text NOT NULL,
    PRIMARY KEY (uid),
    CONSTRAINT "userName_unique" UNIQUE ("userName"),
    CONSTRAINT "phoneNo_unique" UNIQUE ("phoneNo"),
    CONSTRAINT email_unique UNIQUE (email)
);

ALTER TABLE IF EXISTS public."userMaster"
    OWNER to postgres;