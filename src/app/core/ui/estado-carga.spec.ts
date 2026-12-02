import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { EstadoCargaComponent } from './estado-carga';

describe('EstadoCargaComponent', () => {
  function montar(estado: unknown) {
    TestBed.configureTestingModule({ imports: [EstadoCargaComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(EstadoCargaComponent);
    fixture.componentRef.setInput('estado', estado);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el aviso de servidor dormido solo cuando la carga es lenta', () => {
    expect(montar({ tipo: 'cargando', lento: false }).nativeElement.textContent).not.toContain('Despertando');
    TestBed.resetTestingModule();
    expect(montar({ tipo: 'cargando', lento: true }).nativeElement.textContent).toContain(
      'Despertando el servidor',
    );
  });

  it('emite reintentar desde el estado de error', () => {
    const fixture = montar({ tipo: 'error' });
    let veces = 0;
    fixture.componentInstance.reintentar.subscribe(() => veces++);
    const alerta: HTMLElement = fixture.nativeElement.querySelector('[role="alert"]');
    alerta.querySelector('button')!.click();
    expect(veces).toBe(1);
  });

  it('muestra el mensaje de no encontrado', () => {
    const fixture = montar({ tipo: 'no-encontrado' });
    fixture.componentRef.setInput('mensajeNoEncontrado', 'No existe');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No existe');
  });
});
