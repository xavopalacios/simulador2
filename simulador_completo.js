
let clientes = [];
let creditos = [];
let tasaInteresGlobal = 15;
let clienteSeleccionado = null;

let montoMaximoGlobal = 50000;
let montoCalculado = 0;
let plazoIngresado = 0;
let cuotaCalculada = 0;


function ocultarSecciones() {
    const secciones = ["parametros", "clientes", "creditos", "historial", "acercaDe"];
    secciones.forEach(id => {
        document.getElementById(id).classList.remove("activa");
    });
}


function mostrarSeccion(id) {
    ocultarSecciones();
    document.getElementById(id).classList.add("activa");
}


function guardarTasa() {
    let tasa = recuperarInt("tasaInteres");
    if (tasa >= 10 && tasa <= 20) {
        tasaInteresGlobal = tasa;
        mostrarTexto("mensajeTasa", "Tasa configurada correctamente: " + tasa + "%");
    } else {
        mostrarTexto("mensajeTasa", "La tasa debe estar entre 10% y 20%");
    }
}
// Función para guardar el monto máximo de crédito
function guardarMontoMaximo() {
    let montoMax = recuperarFloat("txtMontoMaximo");
    if (montoMax > 0) {
        montoMaximoGlobal = montoMax;
        mostrarTexto("mensajeMontoMax", "Monto máximo configurado correctamente: $" + montoMax);
    } else {
        mostrarTexto("mensajeMontoMax", "El monto máximo debe ser mayor a 0");
    }
}


function guardarCliente() {
    let cedula = recuperaraTexto("txtCedula");
    let nombre = recuperaraTexto("txtNombre");
    let apellido = recuperaraTexto("txtApellido");
    let numero = recuperaraTexto("txtNumero");
    let ingresos = recuperarFloat("txtIngresos");
    let egresos = recuperarFloat("txtEgresos");
    
    if (!cedula || !nombre) return alert("Cédula y Nombre son obligatorios");

    let clienteExistente = buscarCliente(cedula);

    if (clienteExistente == null) {
        let nuevoCliente = { cedula, nombre, apellido, numero, ingresos, egresos };
        clientes.push(nuevoCliente);
    } else {
        clienteExistente.nombre = nombre;
        clienteExistente.apellido = apellido;
        clienteExistente.numero = numero;
        clienteExistente.ingresos = ingresos;
        clienteExistente.egresos = egresos;
    }

    pintarClientes();
    limpiar();
}

function buscarCliente(cedula) {
    for (let i = 0; i < clientes.length; i++) {
        if (clientes[i].cedula === cedula) return clientes[i];
    }
    return null;
}

function seleccionarCliente(cedula) {
    let c = buscarCliente(cedula);
    if (c) {
        mostrarTextoEnCaja("txtCedula", c.cedula);
        mostrarTextoEnCaja("txtNombre", c.nombre);
        mostrarTextoEnCaja("txtApellido", c.apellido);
        mostrarTextoEnCaja("txtNumero",c.numero);
        mostrarTextoEnCaja("txtIngresos", c.ingresos);
        mostrarTextoEnCaja("txtEgresos", c.egresos);
        
    }
}

function pintarClientes() {
    let tbody = document.getElementById("tablaClientes");
    tbody.innerHTML = "";
    clientes.forEach(c => {
        tbody.innerHTML += `
            <tr>
                <td>${c.cedula}</td>
                <td>${c.nombre}</td>
                <td>${c.apellido}</td>
                <td>${c.numero}</td>
                <td>${c.ingresos}</td>
                <td>${c.egresos}</td>
                <td><button onclick="seleccionarCliente('${c.cedula}')">Actualizar</button></td>
            </tr>`;
    });
}

function limpiar() {
    ["txtCedula", "txtNombre", "txtApellido","txtNumero", "txtIngresos", "txtEgresos"].forEach(id => mostrarTextoEnCaja(id, ""));
}


function buscarClienteCredito() {
    let cedula = recuperaraTexto("txtCedulaBusqueda");
    clienteSeleccionado = buscarCliente(cedula);
    let visor = document.getElementById("datosClienteCredito");

    if (clienteSeleccionado) {
        visor.innerHTML = `
            <h3>Datos del Cliente</h3>
            <p><strong>Cédula:</strong> ${clienteSeleccionado.cedula} | 
            <strong>Nombre:</strong> ${clienteSeleccionado.nombre} ${clienteSeleccionado.apellido}</p>
            <p><strong>Número de Teléfono:</strong> ${clienteSeleccionado.numero}</p>
            <p><strong>Ingresos:</strong> $${clienteSeleccionado.ingresos} | 
               <strong>Egresos:</strong> $${clienteSeleccionado.egresos}</p>`;
    } else {
        visor.innerHTML = "<p style='color:red'>Cliente no encontrado</p>";
    }
}

function simularCredito() {
    if (!clienteSeleccionado) return alert("Busque un cliente primero");

    montoCalculado = recuperarFloat("txtMonto");
    plazoIngresado = recuperarInt("txtPlazo");

    if (montoCalculado > montoMaximoGlobal) {
        alert("Error: El monto solicitado ($" + montoCalculado + ") supera el monto máximo permitido por el sistema ($" + montoMaximoGlobal + ").");
        mostrarTextoEnCaja("txtMonto", "");
        return;
    }

    let capacidadPago = (clienteSeleccionado.ingresos - clienteSeleccionado.egresos) * 0.4;
    let totalPagar = montoCalculado + (montoCalculado * (tasaInteresGlobal / 100));
    cuotaCalculada = totalPagar / plazoIngresado;

    let resultadoDiv = document.getElementById("resultadoCredito");
    let btnAsignar = document.getElementById("btnAsignar");
    let aprobado = cuotaCalculada <= capacidadPago;

    resultadoDiv.innerHTML = `
        Capacidad de pago: $${capacidadPago.toFixed(2)}<br>
        Cuota mensual: $${cuotaCalculada.toFixed(2)}<br>
        RESULTADO: ${aprobado ? "APROBADO" : "RECHAZADO"}`;
    
    resultadoDiv.className = aprobado ? "aprobado" : "rechazado";

    if (aprobado) {
        btnAsignar.disabled = false;
    } else {
        btnAsignar.disabled = true;
    }
}

// Función para mostrar créditos VIP (mayores a $5000)
function mostrarCreditosVIP() {
    let tbody = document.getElementById("tablaHistorial");
    tbody.innerHTML = "";
    
    let creditosVIP = creditos.filter(c => c.monto > 5000);

    if (creditosVIP.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="color: var(--error);">No se encontraron créditos VIP mayores a $5000</td></tr>`;
        return;
    }

    creditosVIP.forEach(c => {
        tbody.innerHTML += `
            <tr>
                <td>${c.cedula}</td>
                <td>${c.cliente || (c.nombre + ' ' + c.apellido)}</td>
                <td style="color: var(--exito); font-weight: bold;">$${parseFloat(c.monto).toFixed(2)}</td>
                <td>${c.tasa}%</td>
                <td>${c.plazo} meses</td>
                <td>$${parseFloat(c.cuota).toFixed(2)}</td>
            </tr>`;
    });
}



function asignarCredito() {
    let nuevoCredito = {
        cedula: clienteSeleccionado.cedula,
        nombre: clienteSeleccionado.nombre,
        apellido: clienteSeleccionado.apellido,
        monto: montoCalculado,
        tasa: tasaInteresGlobal,
        plazo: plazoIngresado,
        cuota: cuotaCalculada
    };
    creditos.push(nuevoCredito);
    alert("Crédito registrado con éxito");
    document.getElementById("btnAsignar").disabled = true;
}

function buscarCreditos(cedula) {
    return creditos.filter(c => c.cedula === cedula);
}

function pintarCreditos(arreglo) {
    let tbody = document.getElementById("tablaHistorial");
    tbody.innerHTML = "";
    arreglo.forEach(cr => {
        tbody.innerHTML += `
            <tr>
                <td>${cr.cedula}</td>
                <td>${cr.nombre} ${cr.apellido}</td>
                <td>$${cr.monto}</td>
                <td>${cr.tasa}%</td>
                <td>${cr.plazo} meses</td>
                <td>$${cr.cuota.toFixed(2)}</td>
            </tr>`;
    });
}

function buscarCreditosCliente() {
    let cedula = recuperaraTexto("txtBusquedaHistorial");
    pintarCreditos(buscarCreditos(cedula));
}

function pintarTodosLosCreditos() {
    pintarCreditos(creditos);
}
