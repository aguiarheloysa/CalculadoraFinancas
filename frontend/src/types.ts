export enum TypeTransaction {
  Despesa = 0,
  Receita = 1
}

export enum PurposeCategory {
  Despesa = 0,
  Receita = 1,
  Ambas = 2
}

export interface People {
  id: number;
  name: string;
  age: number;
}

export interface Category {
  id: number;
  description: string;
  purpose: PurposeCategory;
}

export interface Transaction {
  id: number;
  description: string;
  value: number;
  type: TypeTransaction;
  peopleId: number;
  categoryId: number;
  people?: People;
  category?: Category;
}

// Reports
export interface PersonTotalDTO {
  personId: number;
  name: string;
  totalRevenue: number;
  totalExpense: number;
  balance: number;
}

export interface PeopleReportDTO {
  people: PersonTotalDTO[];
  grandTotalRevenue: number;
  grandTotalExpense: number;
  grandNetBalance: number;
}

export interface CategoryTotalDTO {
  categoryId: number;
  description: string;
  totalRevenue: number;
  totalExpense: number;
  balance: number;
}

export interface CategoryReportDTO {
  categories: CategoryTotalDTO[];
  grandTotalRevenue: number;
  grandTotalExpense: number;
  grandNetBalance: number;
}
