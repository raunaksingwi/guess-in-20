// Global type definitions

// Jest testing framework types
declare namespace jest {
  interface MockedFunction<T extends (...args: any[]) => any> extends Function {
    (...args: Parameters<T>): ReturnType<T>;
    mockClear(): void;
    mockResolvedValueOnce(value: any): void;
    mockRejectedValueOnce(error: any): void;
  }

  interface SpyInstance {
    mockImplementation(fn?: (...args: any[]) => any): this;
    mockRestore(): void;
  }

  function fn(): MockedFunction<any>;
  function spyOn(object: any, method: string): SpyInstance;
}

declare const jest: {
  fn(): jest.MockedFunction<any>;
  spyOn(object: any, method: string): jest.SpyInstance;
};

declare const describe: (name: string, fn: () => void) => void;
declare const it: (name: string, fn: () => void | Promise<void>) => void;
declare const beforeEach: (fn: () => void | Promise<void>) => void;
declare const afterEach: (fn: () => void | Promise<void>) => void;
declare const beforeAll: (fn: () => void | Promise<void>) => void;
declare const afterAll: (fn: () => void | Promise<void>) => void;

declare const expect: {
  (actual: any): {
    toBe(expected: any): void;
    toEqual(expected: any): void;
    toHaveBeenCalledWith(...args: any[]): void;
    any(constructor: any): any;
  };
};

// Node.js require for module detection
declare const require: {
  main?: NodeModule;
};

// Process for Node.js environment detection
declare const process: {
  exit: (code?: number) => never;
};