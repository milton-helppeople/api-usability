export class Cliente {
    constructor(cli_cod, cli_nombre, cli_activa_token, cli_token, cli_api_url, cli_refresh_token, cli_last_sync_date) {
      this.cli_cod = cli_cod;
      this.cli_nombre = cli_nombre;
      this.cli_activa_token = cli_activa_token;
      this.cli_token = cli_token;
      this.cli_api_url = cli_api_url;
      this.cli_refresh_token = cli_refresh_token;
      this.cli_last_sync_date = cli_last_sync_date;
    }
  
    static async getAll(connection, valor) {
      // Usar parámetros preparados para evitar SQL injection
      const [rows] = await connection.execute('SELECT * FROM CLIENTE WHERE cli_cod = ?', [valor]);
      return rows.map(row => new Cliente(row.CLI_COD, row.CLI_NOMBRE, row.CLI_ACTIVA_TOKEN, row.CLI_TOKEN, row.CLI_API_URL, row.CLI_REFRESH_TOKEN, row.CLI_LAST_SYNC_DATE));
    }
  }
  export class UpCliente {
    constructor(cli_cod, cli_last_sync_date) {
      this.cli_cod = cli_cod;
      this.cli_last_sync_date = cli_last_sync_date;
    }
  
    static async updateLastSyncDate(connection, valor) {
      const query = `UPDATE CLIENTE SET cli_last_sync_date = NOW() WHERE cli_cod = ?`;
      await connection.execute(query, [valor]);
    }
  }
  
  export class ConexionesBaseDatos {
    constructor(cli_id, cli_codigo, cli_nombre, cli_nombreBaseDatos, cli_urlAPI) {
      this.cli_id = cli_id;
      this.cli_codigo = cli_codigo;
      this.cli_nombre = cli_nombre;
      this.cli_nombreBaseDatos = cli_nombreBaseDatos;
      this.cli_urlAPI = cli_urlAPI;
    }
  
    static async getAll(connection) {
      // Query optimizada con índices sugeridos y validación de datos
      const query = `
        SELECT 
          c.cli_id, 
          c.cli_codigo, 
          c.cli_nombre, 
          c.cli_nombreBaseDatos, 
          c.cli_urlAPI 
        FROM clientes c 
        WHERE c.cli_estado = 1 
          AND c.cli_tipoAmbiente = 1 
          AND c.cli_licencia <> 3
          AND c.cli_urlAPI IS NOT NULL 
          AND c.cli_urlAPI != ''
          AND c.cli_nombreBaseDatos IS NOT NULL
          AND c.cli_nombreBaseDatos != ''
        ORDER BY c.cli_id
      `;
      
      const [rows] = await connection.execute(query);
      
      // Validar y filtrar datos antes de crear objetos
      return rows
        .filter(row => this.validateClientData(row))
        .map(row => new ConexionesBaseDatos(
          row.cli_id, 
          row.cli_codigo, 
          row.cli_nombre, 
          row.cli_nombreBaseDatos, 
          row.cli_urlAPI
        ));
    }

    // Validar datos del cliente antes de procesar
    static validateClientData(row) {
      return row.cli_id && 
             row.cli_nombre && 
             row.cli_nombreBaseDatos && 
             row.cli_urlAPI &&
             typeof row.cli_urlAPI === 'string' &&
             row.cli_urlAPI.startsWith('http');
    }
  }
  
  export class TipoConexionBaseDatos {
    constructor(cxt_cod, cxt_nombre) {
      this.cxt_cod = cxt_cod;
      this.cxt_nombre = cxt_nombre;
    }
  
    static async getAll(connection) {
      const [rows] = await connection.execute('SELECT * FROM TIPO_CONEXION_BASE_DATOS');
      return rows.map(row => new TipoConexionBaseDatos(row.CXT_COD, row.CXT_NOMBRE));
    }
  }

  