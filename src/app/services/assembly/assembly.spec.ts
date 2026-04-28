import { TestBed } from '@angular/core/testing';

import { Assembly } from './assembly';

describe('Assembly', () => {
  let service: Assembly;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Assembly);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
