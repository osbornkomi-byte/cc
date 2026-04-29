import { useState, useEffect, useMemo } from 'react';

import { motion } from 'motion/react';
import { 
  MapPin, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  X,
  CheckCircle2,
  AlertCircle,
  Monitor,
  Wifi,
  Projector
} from 'lucide-react';
import adminService, { Room } from '../services/adminService';

export default function AdminRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  
  // États pour les formulaires
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [roomForm, setRoomForm] = useState({
    name: '',
    capacity: '',
    type: '',
    equipment: [] as string[]
  });

  // Types de salles disponibles
  const roomTypes = [
    { value: 'Cours', label: 'Salle de cours' },
    { value: 'Laboratoire', label: 'Laboratoire' },
    { value: 'Amphithéâtre', label: 'Amphithéâtre' },
    { value: 'Bibliothèque', label: 'Bibliothèque' },
    { value: 'Salle informatique', label: 'Salle informatique' }
  ];

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    try {
      setLoading(true);
      const roomsData = await adminService.getRooms();
      setRooms(roomsData);
    } catch (err) {
      setError('Erreur lors du chargement des salles');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRoom = async () => {
    try {
      setError('');
      setSuccess('');
      
      const roomData = {
        ...roomForm,
        capacity: parseInt(roomForm.capacity)
      };
      
      await adminService.addRoom(roomData);
      setRoomForm({ name: '', capacity: '', type: '', equipment: [] });
      setShowRoomForm(false);
      
      const roomsData = await adminService.getRooms();
      setRooms(roomsData);
      
      setSuccess('Salle ajoutée avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de l\'ajout de la salle');
      console.error(err);
    }
  };

  const handleUpdateRoom = async () => {
    if (!editingRoom) return;
    
    try {
      setError('');
      setSuccess('');
      
      const roomData = {
        ...roomForm,
        capacity: parseInt(roomForm.capacity)
      };
      
      await adminService.updateRoom(editingRoom.id, roomData);
      setRoomForm({ name: '', capacity: '', type: '', equipment: [] });
      setEditingRoom(null);
      setShowRoomForm(false);
      
      const roomsData = await adminService.getRooms();
      setRooms(roomsData);
      
      setSuccess('Salle modifiée avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de la modification de la salle');
      console.error(err);
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette salle ?')) return;
    
    try {
      setError('');
      setSuccess('');
      
      await adminService.deleteRoom(roomId);
      setRooms(rooms.filter(r => r.id !== roomId));
      
      setSuccess('Salle supprimée avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de la suppression de la salle');
      console.error(err);
    }
  };

  const handleEditRoom = (room: Room) => {
    setEditingRoom(room);
    setRoomForm({
      name: room.name,
      capacity: room.capacity.toString(),
      type: room.type,
      equipment: [...room.equipment]
    });
    setShowRoomForm(true);
  };

  const handleEquipmentChange = (equipment: string) => {
    setRoomForm(prev => ({
      ...prev,
      equipment: prev.equipment.includes(equipment)
        ? prev.equipment.filter(e => e !== equipment)
        : [...prev.equipment, equipment]
    }));
  };

  const getRoomTypeColor = (type: string) => {
    switch (type) {
      case 'Cours': return 'bg-blue-50 text-blue-600';
      case 'Laboratoire': return 'bg-purple-50 text-purple-600';
      case 'Amphithéâtre': return 'bg-green-50 text-green-600';
      default: return 'bg-slate-50 text-slate-600';
    }
  };

  const availableEquipment = ['Projecteur', 'Tableau blanc', 'Ordinateur', 'WiFi', 'Micro', 'Sonorisation'];

  const filteredRooms = useMemo(() => {
    return rooms.filter(room => 
      room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.type.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [rooms, searchTerm]);

  if (loading) {

    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#002A22]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestion des Salles</h1>
          <p className="text-slate-500">Gérez les salles et leur équipement</p>
        </div>
        <button
          onClick={() => {
            setShowRoomForm(true);
            setEditingRoom(null);
            setRoomForm({ name: '', capacity: '', type: '', equipment: [] });
          }}
          className="flex items-center gap-2 px-4 py-2 bg-[#002A22] text-white rounded-xl text-sm font-bold hover:bg-[#003a30] transition-all"
        >
          <Plus size={18} />
          Ajouter une salle
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle size={20} className="text-red-600" />
          <span className="text-red-600">{error}</span>
        </div>
      )}
      
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 size={20} className="text-emerald-600" />
          <span className="text-emerald-600">{success}</span>
        </div>
      )}

      {/* Formulaire d'ajout/modification de salle */}
      {showRoomForm && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl border border-slate-200 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900">
              {editingRoom ? 'Modifier une salle' : 'Ajouter une nouvelle salle'}
            </h3>
            <button
              onClick={() => {
                setShowRoomForm(false);
                setEditingRoom(null);
                setRoomForm({ name: '', capacity: '', type: '', equipment: [] });
              }}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Nom de la salle</label>
              <input
                type="text"
                value={roomForm.name}
                onChange={(e) => setRoomForm(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                placeholder="Salle 101"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Capacité</label>
              <input
                type="number"
                value={roomForm.capacity}
                onChange={(e) => setRoomForm(prev => ({ ...prev, capacity: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
                placeholder="30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Type de salle</label>
              <select
                value={roomForm.type}
                onChange={(e) => setRoomForm(prev => ({ ...prev, type: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002A22]/20"
              >
                <option value="">Sélectionner un type</option>
                {roomTypes.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">Équipement disponible</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {availableEquipment.map(equipment => (
                <label key={equipment} className="flex items-center gap-2 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                  <input
                    type="checkbox"
                    checked={roomForm.equipment.includes(equipment)}
                    onChange={() => handleEquipmentChange(equipment)}
                    className="w-4 h-4 text-[#002A22] rounded focus:ring-[#002A22]/20"
                  />
                  <span className="text-sm">{equipment}</span>
                </label>
              ))}
            </div>
          </div>
          
          <div className="flex justify-end gap-3">
            <button
              onClick={() => {
                setShowRoomForm(false);
                setEditingRoom(null);
                setRoomForm({ name: '', capacity: '', type: '', equipment: [] });
              }}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={editingRoom ? handleUpdateRoom : handleAddRoom}
              disabled={!roomForm.name || !roomForm.capacity || !roomForm.type}
              className="px-4 py-2 bg-[#002A22] text-white rounded-lg hover:bg-[#003a30] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {editingRoom ? 'Modifier' : 'Ajouter'}
            </button>
          </div>
        </motion.div>
      )}

      {/* Barre de recherche */}
      <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 flex-1 max-w-md">
        <Search size={18} className="text-slate-400" />
        <input 
          type="text" 
          placeholder="Rechercher une salle..." 
          className="bg-transparent border-none focus:ring-0 text-sm w-full"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>


      {/* Tableau des salles */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Nom</th>
                <th className="px-6 py-4">Capacité</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Équipement</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRooms.map((room, index) => (

                <motion.tr
                  key={room.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <MapPin size={16} className="text-[#002A22]" />
                      <span className="text-sm font-bold text-slate-900">{room.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-slate-900">{room.capacity} personnes</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-medium text-[#002A22]`}>
                      {room.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {room.equipment.map((equipment, eqIndex) => (
                        <span key={eqIndex} className="text-xs font-medium text-[#002A22] relative after:content-[','] last:after:content-[''] mr-1">
                          {equipment}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleEditRoom(room)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDeleteRoom(room.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {rooms.length === 0 && (
          <div className="text-center py-12">
            <MapPin size={48} className="text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">Aucune salle trouvée</p>
          </div>
        )}
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <MapPin size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Total des salles</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">{rooms.length}</h3>
          <p className="text-xs mt-4 text-slate-500">
            {rooms.reduce((acc, room) => acc + room.capacity, 0)} places au total
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <Monitor size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Laboratoires</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">
            {rooms.filter(r => r.type === 'Laboratoire').length}
          </h3>
          <p className="text-xs mt-4 text-slate-500">
            Salles de TP
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <Projector size={20} className="text-[#002A22]" />
          </div>
          <p className="text-slate-500 text-sm font-medium">Amphithéâtres</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">
            {rooms.filter(r => r.type === 'Amphithéâtre').length}
          </h3>
          <p className="text-xs mt-4 text-slate-500">
            Grandes salles
          </p>
        </div>
      </div>
    </div>
  );
}
