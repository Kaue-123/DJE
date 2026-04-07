import { PartialType } from '@nestjs/mapped-types';
import { CreateDjeDto } from './create-dje.dto';

export class UpdateDjeDto extends PartialType(CreateDjeDto) {}
