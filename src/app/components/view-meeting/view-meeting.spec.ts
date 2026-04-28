import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewMeeting } from './view-meeting';

describe('ViewMeeting', () => {
  let component: ViewMeeting;
  let fixture: ComponentFixture<ViewMeeting>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewMeeting],
    }).compileComponents();

    fixture = TestBed.createComponent(ViewMeeting);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
