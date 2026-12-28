/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.cdninstagram.com' },
      { protocol: 'https', hostname: 'scontent.cdninstagram.com' },
      { protocol: 'https', hostname: '**.fbcdn.net' },
      { protocol: 'https', hostname: '**.supabase.co' },
    ],
  },
  experimental: {
    workerThreads: false,
    cpus: 1,
  },
  async redirects() {
    // POA, informes y planes del portal de transparencia en mantenimiento:
    // se redirigen también sus archivos directos para que no queden expuestos.
    const enMantenimiento = [
      '/2.2.1_POA_Regional_15_2025.pdf',
      '/informe_trimestre_1.pdf',
      '/informe_trimestre_2.pdf',
      '/4_registro_de_ejecucion.pdf',
      '/matriz_de_alineacion_estrategica.pdf',
      '/plan_trimestral_1_2025.csv',
      '/plan_trimestral_2_2025.csv',
      '/plan_trimestral_3_2025.csv',
    ]
    return enMantenimiento.map(source => ({
      source,
      destination: '/transparencia#mantenimiento',
      permanent: false,
    }))
  },
}

module.exports = nextConfig
