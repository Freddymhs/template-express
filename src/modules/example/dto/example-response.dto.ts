export interface ExampleResponseDto {
  id: string;
  name: string;
  description: string | null;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExampleListResponseDto {
  data: ExampleResponseDto[];
  total: number;
}
