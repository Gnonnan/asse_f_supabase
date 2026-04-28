import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewReunion } from './new-reunion';

describe('NewReunion', () => {
  let component: NewReunion;
  let fixture: ComponentFixture<NewReunion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewReunion],
    }).compileComponents();

    fixture = TestBed.createComponent(NewReunion);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
