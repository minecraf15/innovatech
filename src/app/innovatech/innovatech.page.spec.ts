import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InnovatechPage } from './innovatech.page';

describe('InnovatechPage', () => {
  let component: InnovatechPage;
  let fixture: ComponentFixture<InnovatechPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(InnovatechPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
