```javascript
const fs = require('fs');
const path = require('path');

// === PORTAFOLIO DE INVERSIONES SIMULATOR ===

class InversionPortafolio {
  constructor() {
    this.activos = [];
    this.historialValor = [];
    this.fechaCreacion = new Date();
    this.capital_inicial = 0;
  }

  agregarActivo(nombre, cantidad, precioInicial, tipo = 'accion') {
    const activo = {
      id: this.activos.length + 1,
      nombre,
      cantidad,
      precioInicial,
      precioActual: precioInicial,
      tipo,
      historialPrecios: [precioInicial],
      fechaCompra: new Date()
    };
    this.activos.push(activo);
    return activo;
  }

  actualizarPrecio(idActivo, nuevoPrecio) {
    const activo = this.activos.find(a => a.id === idActivo);
    if (activo) {
      activo.precioActual = nuevoPrecio;
      activo.historialPrecios.push(nuevoPrecio);
      return true;
    }
    return false;
  }

  simularFluctuacionMercado(volatilidad = 0.05) {
    this.activos.forEach(activo => {
      const cambio = (Math.random() - 0.5) * 2 * volatilidad;
      const nuevoPrecio = activo.precioActual * (1 + cambio);
      this.actualizarPrecio(activo.id, parseFloat(nuevoPrecio.toFixed(2)));
    });
    this.registrarValorPortafolio();
  }

  registrarValorPortafolio() {
    const valorTotal = this.calcularValorTotal();
    this.historialValor.push({
      fecha: new Date(),
      valor: valorTotal
    });
  }

  calcularValorTotal() {
    return this.activos.reduce((total, activo) => {
      return total + (activo.cantidad * activo.precioActual);
    }, 0);
  }

  calcularRendimiento() {
    const capitalInicial = this.activos.reduce((total, activo) => {
      return total + (activo.cantidad * activo.precioInicial);
    }, 0);
    const valorActual = this.calcularValorTotal();
    return ((valorActual - capitalInicial) / capitalInicial * 100).toFixed(2);
  }

  obtenerResumenActivos() {
    return this.activos.map(activo => {
      const gananciaPerdida = (activo.cantidad * activo.precioActual) - 
                             (activo.cantidad * activo.precioInicial);
      const porcentaje = ((activo.precioActual - activo.precioInicial) / 
                         activo.precioInicial * 100).toFixed(2);
      return {
        nombre: activo.nombre,
        cantidad: activo.cantidad,
        precioInicial: activo.precioInicial.toFixed(2),
        precioActual: activo.precioActual.toFixed(2),
        valorTotal: (activo.cantidad * activo.precioActual).toFixed(2),
        gananciaPerdida: gananciaPerdida.toFixed(2),
        porcentaje: porcentaje + '%'
      };
    });
  }
}

// === GENERADOR DE GRÁFICAS ASCII ===

class GraficasASCII {
  static generarGraficaLineas(datos, titulo, ancho = 80, alto = 20) {
    if (datos.length === 0) return '';

    const valores = datos.map(d => typeof d === 'object' ? d.valor : d);
    const minVal = Math.min(...valores);
    const maxVal = Math.max(...valores);
    const rango = maxVal - minVal || 1;

    let grafica = `\n╔${'═'.repeat(ancho - 2)}╗\n`;
    grafica += `║ ${titulo.padEnd(ancho - 4)} ║\n`;
    grafica += `╠${'═'.repeat(ancho - 2)}╣\n`;

    const matriz = Array(alto).fill(null).map(() => Array(ancho).fill(' '));

    for (let i = 0; i < datos.length && i < ancho - 4; i++) {
      const valor = valores[i];
      const y = Math.floor(((valor - minVal) / rango) * (alto - 3));
      const posY = alto - 3 - y;
      if (posY >= 0 && posY < alto - 3) {
        matriz[posY][i + 2] = '█';
      }
    }

    for (let i = 0; i < alto - 3; i++) {
      grafica += '║ ' + matriz[i].join('') + ' ║\n';
    }

    grafica += `║ ${minVal.toFixed(2).padEnd(ancho - 4)} ║\n`;
    grafica += `╚${'═'.repeat(ancho - 2)}╝\n`;

    return grafica;
  }

  static generarGraficaBarras(datos, titulo, ancho = 80) {
    let grafica = `\n╔${'═'.repeat(ancho - 2)}╗\n`;
    grafica += `║ ${titulo.padEnd(ancho - 4)} ║\n`;
    grafica += `╠${'═'.repeat(ancho - 2)}╣\n`;

    const maxValor = Math.max(...datos.map(d => d.valor));

    datos.forEach(dato => {
      const barraLongitud = Math.