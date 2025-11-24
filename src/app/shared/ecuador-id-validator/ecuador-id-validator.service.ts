import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class EcuadorIdValidatorService {

  validateId(id: string): boolean {
    return this.isValidId(id, 10);
  }

  validateRuc(ruc: string): boolean {
    if (ruc.length !== 13) {
      return false;
    }

    const idPart = ruc.substring(0, 10);
    if (!this.isValidId(idPart, 10)) {
      return false;
    }

    const lastThreeDigits = ruc.substring(10, 13);
    return lastThreeDigits === '001';
  }

  private isValidId(id: string, expectedLength: number): boolean {
    if (id.length !== expectedLength) {
      return false;
    }

    const regionDigit = Number(id.substring(0, 2));

    if (regionDigit < 1 || regionDigit > 24) {
      return false;
    }

    const lastDigit = Number(id.substring(9, 10));
    const evenSum = this.calculateEvenSum(id);
    const oddSum = this.calculateOddSum(id);
    const totalSum = evenSum + oddSum;
    const validatorDigit = this.calculateValidatorDigit(totalSum);

    return validatorDigit === lastDigit;
  }

  private calculateEvenSum(id: string): number {
    return Number(id[1]) + Number(id[3]) + Number(id[5]) + Number(id[7]);
  }

  private calculateOddSum(id: string): number {
    return this.multiplyAndAdjust(Number(id[0])) +
           this.multiplyAndAdjust(Number(id[2])) +
           this.multiplyAndAdjust(Number(id[4])) +
           this.multiplyAndAdjust(Number(id[6])) +
           this.multiplyAndAdjust(Number(id[8]));
  }

  private multiplyAndAdjust(number: number): number {
    const result = number * 2;
    return result > 9 ? result - 9 : result;
  }

  private calculateValidatorDigit(sum: number): number {
    const nextTens = Math.ceil(sum / 10) * 10;
    const validatorDigit = nextTens - sum;
    return validatorDigit === 10 ? 0 : validatorDigit;
  }
}
