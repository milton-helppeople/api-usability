import { connectDatabase, generateMapping } from "./databaseMysql.js";
import { ConexionesBaseDatos } from "./repository.js";
//import dotenv from 'dotenv';
import axios from 'axios';

const main = async () => {
    try {
        
        console.log("Empezando proceso")
        let con;

        console.log("realizando conexion a base de Datos multi")
        con = await connectDatabase();
        const val = await generateMapping(con);

        console.log("proceso de extracion de datos de los clientes")
        const conexiones = await ConexionesBaseDatos.getAll(con);

        for (let i = 0; i < conexiones.length; i++) {
            const peticion = conexiones[i];
            await enviarPeticion(peticion);
        }

        async function enviarPeticion(clinetes) {
            const url = clinetes.cli_urlAPI + "/" + process.env.URL_SERVICES;
            //const url = "http://localhost/HelppeopleRestServiceGIT/api/services/UseApi"
            let id = clinetes.cli_id;
            let nameCli = clinetes.cli_nombre;

            let currentMonth = new Date().getMonth() + 1;
            let currentYear = new Date().getFullYear();
            //const currentMonth = 1

            if(currentMonth === 1){
                currentMonth = 12
                currentYear = currentYear - 1   
            }

            currentMonth = currentMonth - 1

            console.log("Iniciando proceso para el cliente", nameCli)

            try {
                const response = await axios.get(url);

                if (!response || !response.data) {
                    console.log(`No se obtuvo una respuesta válida para Cliente: ${nameCli}. Continuando con el siguiente.`);
                    return;
                }

                const data = response.data;
                let dataBase = clinetes.cli_nombreBaseDatos

                const filteredData = data.Values.filter(item => item.Anio === null && item.Mes === null);
                const currentMonthData = data.Values.find(item => item.Anio === currentYear && item.Mes === currentMonth);



                const obj = filteredData[0];

                if (currentMonthData) {

                    console.log('preparando la inserción en la Base de datos.')

                    const anio = currentMonthData.Anio;
                    const mes = currentMonthData.Mes;
                    const Cant_solicitudes = currentMonthData.Cant_solicitudes;
                    const formularios = currentMonthData.Formularios;

                    const cantUsuarios = obj.Cant_usuarios;
                    const cantActivos = obj.Cant_activos;
                    const cantAdjuntos = obj.Cant_adjuntos;
                    const tamanioAdjuntos = obj.Tamanio_adjuntos;
                    const flujos = obj.Flujos;

                    const user_creation = 'user_lambda';

                    const now = new Date();

                    const year = now.getFullYear();
                    const month = String(now.getMonth() + 1).padStart(2, '0');
                    const day = String(now.getDate()).padStart(2, '0');

                    const hours = String(now.getHours()).padStart(2, '0');
                    const minutes = String(now.getMinutes()).padStart(2, '0');
                    const seconds = String(now.getSeconds()).padStart(2, '0');

                    const getTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

                    const sql = `INSERT INTO uso_herramienta (
                            uso_idcliente, 
                            uso_nombreBaseDatos, 
                            uso_mes, 
                            uso_anio, 
                            uso_cantidadSolicitudes, 
                            uso_cantidadUsuarios, 
                            uso_cantidadActivos, 
                            uso_cantidadAdjuntos, 
                            uso_tamanioAdjuntos, 
                            uso_cantidadFormularios, 
                            uso_cantidadFlujos, 
                            user_creation, 
                            date_creation, 
                            user_update, 
                            date_update
                        ) 
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

                    const values = [
                        id,
                        dataBase,
                        mes,
                        anio,
                        Cant_solicitudes,
                        cantUsuarios,
                        cantActivos,
                        cantAdjuntos,
                        tamanioAdjuntos,
                        formularios,
                        flujos,
                        user_creation,
                        getTime,
                        user_creation,
                        getTime
                    ];

                    //await con.execute(sql, values);
                    console.log('Datos insertados correctamente');
                } else {
                    console.log(`No se obtuvo una respuesta válida para idCliente: ${id}. Continuando con el siguiente.`);
                }
            } catch (error) {
                console.log('No ha sido posible realizar la conexion con el servicio');
            }
        }

        if (con) {
            con.end();
            console.log('Conexión a la base de datos cerrada');
        }

    } catch (error) {
        console.log("Errores -------->", error);
    }
}

main()
