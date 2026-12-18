# Library loan schema

This schema tracks members borrowing physical copies of library titles.

## Member

- `member_id`: primary key
- `name`: required text
- `email`: required, unique text

## Loan

- `loan_id`: primary key
- `member_id`: required foreign key to `Member.member_id`
- `opened_at`: required timestamp

## Copy

- `copy_id`: primary key
- `barcode`: required, unique text
- `title`: required text

## LoanCopy

- Composite primary key: (`loan_id`, `copy_id`)
- `loan_id`: required foreign key to `Loan.loan_id`
- `copy_id`: required foreign key to `Copy.copy_id`
- `returned_at`: nullable timestamp

Each loan belongs to exactly one member; a member can have zero or many loans. Each loan contains one or more copies. A copy can appear in zero or many loan records over time. Each LoanCopy row refers to exactly one loan and one copy. A copy is returned when `returned_at` is set; the value is null while it is on loan.
