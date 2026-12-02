export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '14.18'
  }
  public: {
    Tables: {
      fichas: {
        Row: {
          actualizado_en: string
          audio_id: string | null
          creado_en: string
          dato_santi: string | null
          estado: Database['public']['Enums']['estado_contenido']
          historia: string | null
          id: string
          idioma: Database['public']['Enums']['idioma']
          procedencia: Json | null
          punto_id: string
          que_ves: string | null
          revisado_en: string | null
          revisado_por: string | null
          titulo: string
          transcripcion: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          audio_id?: string | null
          creado_en?: string
          dato_santi?: string | null
          estado?: Database['public']['Enums']['estado_contenido']
          historia?: string | null
          id?: string
          idioma: Database['public']['Enums']['idioma']
          procedencia?: Json | null
          punto_id: string
          que_ves?: string | null
          revisado_en?: string | null
          revisado_por?: string | null
          titulo: string
          transcripcion?: string | null
        }
        Update: {
          actualizado_en?: string
          audio_id?: string | null
          creado_en?: string
          dato_santi?: string | null
          estado?: Database['public']['Enums']['estado_contenido']
          historia?: string | null
          id?: string
          idioma?: Database['public']['Enums']['idioma']
          procedencia?: Json | null
          punto_id?: string
          que_ves?: string | null
          revisado_en?: string | null
          revisado_por?: string | null
          titulo?: string
          transcripcion?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'fichas_audio_id_fkey'
            columns: ['audio_id']
            isOneToOne: false
            referencedRelation: 'medios'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'fichas_punto_id_fkey'
            columns: ['punto_id']
            isOneToOne: false
            referencedRelation: 'puntos'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'fichas_revisado_por_fkey'
            columns: ['revisado_por']
            isOneToOne: false
            referencedRelation: 'perfiles'
            referencedColumns: ['id']
          },
        ]
      }
      fuentes: {
        Row: {
          actualizado_en: string
          cita: string
          creado_en: string
          id: string
          procedencia: Json | null
          tipo: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          cita: string
          creado_en?: string
          id?: string
          procedencia?: Json | null
          tipo: string
          url?: string | null
        }
        Update: {
          actualizado_en?: string
          cita?: string
          creado_en?: string
          id?: string
          procedencia?: Json | null
          tipo?: string
          url?: string | null
        }
        Relationships: []
      }
      medios: {
        Row: {
          actualizado_en: string
          alto: number | null
          ancho: number | null
          creado_en: string
          credito: string | null
          derechos: string | null
          duracion_s: number | null
          fecha_original: string | null
          id: string
          idioma: Database['public']['Enums']['idioma'] | null
          orden: number
          peso_bytes: number | null
          procedencia: Json | null
          punto_id: string | null
          ruta: string
          texto_alternativo: NonNullable<Json>
          tipo: Database['public']['Enums']['tipo_medio']
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          alto?: number | null
          ancho?: number | null
          creado_en?: string
          credito?: string | null
          derechos?: string | null
          duracion_s?: number | null
          fecha_original?: string | null
          id?: string
          idioma?: Database['public']['Enums']['idioma'] | null
          orden?: number
          peso_bytes?: number | null
          procedencia?: Json | null
          punto_id?: string | null
          ruta: string
          texto_alternativo?: NonNullable<Json>
          tipo: Database['public']['Enums']['tipo_medio']
        }
        Update: {
          actualizado_en?: string
          alto?: number | null
          ancho?: number | null
          creado_en?: string
          credito?: string | null
          derechos?: string | null
          duracion_s?: number | null
          fecha_original?: string | null
          id?: string
          idioma?: Database['public']['Enums']['idioma'] | null
          orden?: number
          peso_bytes?: number | null
          procedencia?: Json | null
          punto_id?: string | null
          ruta?: string
          texto_alternativo?: NonNullable<Json>
          tipo?: Database['public']['Enums']['tipo_medio']
        }
        Relationships: [
          {
            foreignKeyName: 'medios_punto_id_fkey'
            columns: ['punto_id']
            isOneToOne: false
            referencedRelation: 'puntos'
            referencedColumns: ['id']
          },
        ]
      }
      perfiles: {
        Row: {
          actualizado_en: string
          creado_en: string
          id: string
          nombre: string | null
          rol: Database['public']['Enums']['rol_usuario'] | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          creado_en?: string
          id: string
          nombre?: string | null
          rol?: Database['public']['Enums']['rol_usuario'] | null
        }
        Update: {
          actualizado_en?: string
          creado_en?: string
          id?: string
          nombre?: string | null
          rol?: Database['public']['Enums']['rol_usuario'] | null
        }
        Relationships: []
      }
      publicaciones: {
        Row: {
          actualizado_en: string
          contenido: string | null
          creada_por: string | null
          creado_en: string
          desplegado_en: string | null
          error: string | null
          estado: Database['public']['Enums']['estado_publicacion']
          id: string
          resumen: NonNullable<Json>
          sha256: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          contenido?: string | null
          creada_por?: string | null
          creado_en?: string
          desplegado_en?: string | null
          error?: string | null
          estado?: Database['public']['Enums']['estado_publicacion']
          id?: string
          resumen?: NonNullable<Json>
          sha256?: string | null
          version?: never
        }
        Update: {
          actualizado_en?: string
          contenido?: string | null
          creada_por?: string | null
          creado_en?: string
          desplegado_en?: string | null
          error?: string | null
          estado?: Database['public']['Enums']['estado_publicacion']
          id?: string
          resumen?: NonNullable<Json>
          sha256?: string | null
          version?: never
        }
        Relationships: [
          {
            foreignKeyName: 'publicaciones_creada_por_fkey'
            columns: ['creada_por']
            isOneToOne: false
            referencedRelation: 'perfiles'
            referencedColumns: ['id']
          },
        ]
      }
      punto_fuentes: {
        Row: {
          actualizado_en: string
          creado_en: string
          fuente_id: string
          nivel_confianza: Database['public']['Enums']['nivel_confianza']
          nota: string | null
          punto_id: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          creado_en?: string
          fuente_id: string
          nivel_confianza: Database['public']['Enums']['nivel_confianza']
          nota?: string | null
          punto_id: string
        }
        Update: {
          actualizado_en?: string
          creado_en?: string
          fuente_id?: string
          nivel_confianza?: Database['public']['Enums']['nivel_confianza']
          nota?: string | null
          punto_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'punto_fuentes_fuente_id_fkey'
            columns: ['fuente_id']
            isOneToOne: false
            referencedRelation: 'fuentes'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'punto_fuentes_punto_id_fkey'
            columns: ['punto_id']
            isOneToOne: false
            referencedRelation: 'puntos'
            referencedColumns: ['id']
          },
        ]
      }
      puntos: {
        Row: {
          actualizado_en: string
          creado_en: string
          es_esencial: boolean
          id: string
          orden: number
          pos_x: number | null
          pos_y: number | null
          slug: string
          tiene_3d: boolean
          zona_id: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          creado_en?: string
          es_esencial?: boolean
          id?: string
          orden: number
          pos_x?: number | null
          pos_y?: number | null
          slug: string
          tiene_3d?: boolean
          zona_id: string
        }
        Update: {
          actualizado_en?: string
          creado_en?: string
          es_esencial?: boolean
          id?: string
          orden?: number
          pos_x?: number | null
          pos_y?: number | null
          slug?: string
          tiene_3d?: boolean
          zona_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'puntos_zona_id_fkey'
            columns: ['zona_id']
            isOneToOne: false
            referencedRelation: 'zonas'
            referencedColumns: ['id']
          },
        ]
      }
      textos_interfaz: {
        Row: {
          actualizado_en: string
          actualizado_por: string | null
          clave: string
          idioma: Database['public']['Enums']['idioma']
          texto: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          actualizado_por?: string | null
          clave: string
          idioma: Database['public']['Enums']['idioma']
          texto: string
        }
        Update: {
          actualizado_en?: string
          actualizado_por?: string | null
          clave?: string
          idioma?: Database['public']['Enums']['idioma']
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: 'textos_interfaz_actualizado_por_fkey'
            columns: ['actualizado_por']
            isOneToOne: false
            referencedRelation: 'perfiles'
            referencedColumns: ['id']
          },
        ]
      }
      zonas: {
        Row: {
          actualizado_en: string
          contorno_id: string | null
          creado_en: string
          disponible: boolean
          foto_id: string | null
          id: string
          ilustracion_id: string | null
          orden: number
          slug: string
          usa_camara: boolean
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          contorno_id?: string | null
          creado_en?: string
          disponible?: boolean
          foto_id?: string | null
          id?: string
          ilustracion_id?: string | null
          orden: number
          slug: string
          usa_camara?: boolean
        }
        Update: {
          actualizado_en?: string
          contorno_id?: string | null
          creado_en?: string
          disponible?: boolean
          foto_id?: string | null
          id?: string
          ilustracion_id?: string | null
          orden?: number
          slug?: string
          usa_camara?: boolean
        }
        Relationships: [
          {
            foreignKeyName: 'zonas_contorno_id_fkey'
            columns: ['contorno_id']
            isOneToOne: false
            referencedRelation: 'medios'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'zonas_foto_id_fkey'
            columns: ['foto_id']
            isOneToOne: false
            referencedRelation: 'medios'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'zonas_ilustracion_id_fkey'
            columns: ['ilustracion_id']
            isOneToOne: false
            referencedRelation: 'medios'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      es_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      es_archivo_de_medios_valido: {
        Args: { nombre: string }
        Returns: boolean
      }
      es_carpeta_de_medios: { Args: { nombre: string }; Returns: boolean }
      es_personal: { Args: Record<PropertyKey, never>; Returns: boolean }
      instantanea_para_desplegar: {
        Args: Record<PropertyKey, never>
        Returns: {
          contenido: string
          estado: Database['public']['Enums']['estado_publicacion']
          sha256: string
          version: number
        }[]
      }
      reordenar_puntos: {
        Args: { p_ids: string[]; p_zona_id: string }
        Returns: {
          nuevo_orden: number
          punto_id: string
        }[]
      }
      rol_actual: {
        Args: Record<PropertyKey, never>
        Returns: Database['public']['Enums']['rol_usuario']
      }
    }
    Enums: {
      estado_contenido: 'borrador' | 'revision' | 'aprobado'
      estado_publicacion: 'generando' | 'desplegando' | 'publicada' | 'fallida'
      idioma: 'es' | 'cak' | 'en'
      nivel_confianza: 'documentado' | 'probable' | 'especulativo'
      rol_usuario: 'editor' | 'revisor' | 'admin'
      tipo_medio: 'foto' | 'foto_historica' | 'audio' | 'ilustracion' | 'modelo_3d'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      estado_contenido: ['borrador', 'revision', 'aprobado'],
      estado_publicacion: ['generando', 'desplegando', 'publicada', 'fallida'],
      idioma: ['es', 'cak', 'en'],
      nivel_confianza: ['documentado', 'probable', 'especulativo'],
      rol_usuario: ['editor', 'revisor', 'admin'],
      tipo_medio: ['foto', 'foto_historica', 'audio', 'ilustracion', 'modelo_3d'],
    },
  },
} as const
