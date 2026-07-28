<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ruangan extends Model
{
    use HasFactory;

    protected $table = 'ruangans';

    protected $fillable = [
        'kode_ruang',
        'nama_ruang',
        'penanggung_jawab',
        'keterangan'
    ];

    public function barangs()
    {
        return $this->hasMany(barang::class, 'ruangan_id');
    }
}
