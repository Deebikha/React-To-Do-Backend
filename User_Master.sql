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


Select * from todolist inner join "userMaster" on todolist.assignedto="userMaster".uid;

Select * from  "userMaster" left join todolist  on todolist.assignedto="userMaster".uid;

Select * from  "userMaster" Right join todolist  on todolist.assignedto="userMaster".uid;

Select * from  todolist Right join "userMaster"  on todolist.assignedto="userMaster".uid;

Select * from todolist full join "userMaster" on todolist.assignedto="userMaster".uid;

Select * from todolist cross join "userMaster" ;

Select assignedto from todolist union Select "uid" from "userMaster";

Select assignedto from todolist union all select "uid" from "userMaster" Order by "assignedto";

Select "taskName" from todolist where assignedto in( Select "uid" from "userMaster" where uid=13);
Select "userName" from "userMaster" where uid in(Select assignedto from todolist where assignedto IS NOT NULL);

Select * from todolist where "dueDate" >'2026-05-18';

Select * from todolist where "dueDate"<CURRENT_DATE;

Select "taskName","dueDate" ,ROW_NUMBER() over(order by "dueDate") from todolist;
Select "taskName","status",RANK() over(order by "status")as "Priority" from todolist;
Select "taskName","status",DENSE_RANK() over(order by "status")as "Priority" from todolist;

Select "taskName","dueDate" ,"status",ROW_NUMBER() over(partition by status order by "dueDate")as row_no from todolist;

Select "taskName","dueDate","status",RANK() over(partition by status order by "dueDate")as "Priority" from todolist;

Select "taskName","dueDate","status",DENSE_RANK() over(partition by status order by "dueDate")as "Priority" from todolist;